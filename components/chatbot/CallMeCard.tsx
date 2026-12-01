"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Garima's chat: "call me now". Under her offer ("अभी कॉल करवाऊँ या कॉल-बैक?"), the visitor taps to be called at once
 * — on the number this chat verified already, or after a WhatsApp OTP for a new one — and our phone line rings their
 * mobile, Garima says she is connecting them, and the call goes to the team level by level (backend chat.phonecall).
 * The card then follows the call. "Call back" sends the usual callback request instead.
 */

const API = (process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === "production" ? "https://api.mokshasewa.org/api/v1" : "http://localhost:5003/api/v1")).replace(/\/+$/, "");
/** Must match CHAT_CALL_OTP_PROFILE in the backend (chat.phonecall) */
const CALL_OTP_PROFILE = "CHAT_CALL";

type Step = "choose" | "confirm" | "number" | "otp" | "calling" | "over";
type CallState = "ringing" | "answered" | "connecting" | "team" | "missed-team" | "done-team" | "done" | "not-answered" | "unknown";
/** Who of the team is rung, or picked up (the Transfer Team's list) */
type Person = { name: string; designation?: string };

const TEXT = {
  hi: {
    callNow: "📞 अभी कॉल करें",
    callback: "🕑 कॉल-बैक नोट करें",
    callbackAsk: "मुझे कॉल-बैक चाहिए",
    confirm: (last4: string) => `आपके नंबर …${last4} पर अभी कॉल करें?`,
    yesCall: "हाँ, कॉल करें",
    otherNumber: "दूसरा नंबर",
    numberLabel: "आपका 10 अंकों का मोबाइल नंबर",
    sendOtp: "WhatsApp पर OTP भेजें",
    otpLabel: (last4: string) => `…${last4} पर WhatsApp में आया 6 अंकों का OTP`,
    verifyCall: "पक्का करें और कॉल करें",
    resend: "OTP फिर से भेजें",
    badNumber: "कृपया सही 10 अंकों का मोबाइल नंबर लिखिए।",
    badOtp: "कृपया 6 अंकों का OTP लिखिए।",
    working: "एक पल…",
    state: {
      ringing: (last4: string) => `📞 आपके फ़ोन (…${last4}) पर हमारी कॉल जा रही है — कृपया उठाइए।`,
      answered: "✅ कॉल जुड़ गई — गरिमा आपको हमारी टीम से जोड़ रही हैं।",
      connecting: "🎵 सीनियर से जोड़ा जा रहा है… कृपया लाइन पर बने रहिए।",
      team: "✅ आप हमारी टीम से बात कर रहे हैं।",
      "missed-team": "सीनियर अभी उपलब्ध नहीं हैं — आपका कॉल-बैक नोट कर लिया गया है।",
      "done-team": "कॉल समाप्त हुई। हमारी टीम से बात करने के लिए धन्यवाद।",
      done: "कॉल समाप्त हुई। धन्यवाद!",
      "not-answered": "कॉल नहीं उठी।",
      unknown: "कॉल की स्थिति देखी जा रही है…",
    } as Record<CallState, string | ((last4: string) => string)>,
    again: "फिर से कॉल करें",
    // With the senior's name: who is rung, who they are talking with
    person: {
      connecting: (p: string) => `🎵 हमारे अधिकारी ${p} को कॉल जा रही है… कृपया लाइन पर बने रहिए।`,
    } as Partial<Record<CallState, (p: string) => string>>,
    who: (p: Person) => `${p.name} जी${p.designation ? ` (${p.designation})` : ""}`,
    connected: (p: string, clock: string) => `✅ कॉल कनेक्ट हुई — आप ${p ? `हमारे अधिकारी ${p}` : "हमारी टीम"} से बात कर रहे हैं · ${clock}`,
    disconnected: (p: string, talk: string) => `📴 कॉल डिस्कनेक्ट हुई${p ? ` — ${p} से` : ""}${talk ? ` ${talk} बात हुई` : ""}।`,
    talk: (s: number) => (s >= 60 ? `${Math.floor(s / 60)} मिनट${s % 60 ? ` ${s % 60} सेकंड` : ""}` : `${s} सेकंड`),
    // What Garima says in the chat (aloud too): the OTP, the call, how it went
    say: {
      otp: (last4: string) => `आपके WhatsApp (…${last4}) पर 6 अंकों का OTP भेज दिया है। कृपया वह OTP नीचे लिखिए — नंबर पक्का होते ही मैं आपकी कॉल लगा दूँगी।`,
      calling: (last4: string) => `जी, आपके फ़ोन (…${last4}) पर अभी हमारी कॉल आ रही है — कृपया उठाइए। वहीं मैं आपको हमारे सीनियर अधिकारी से जोड़ दूँगी।`,
      doneTeam: (you: string, p?: Person, talk?: string) =>
        `${you}आपकी बात ${p ? `हमारे अधिकारी ${p.name} जी से` : "हमारी टीम से"}${talk ? ` ${talk}` : ""} हुई। आशा करती हूँ आपको पूरी जानकारी समझ आ गई होगी और आपकी समस्या हल हो गई होगी। आपकी बातचीत का सार मैं अभी यहाँ भेजती हूँ।`,
      summary: (text: string, whatsapp: boolean) =>
        `आपकी बातचीत का सार: ${text}${whatsapp ? " यह सार आपके WhatsApp पर भी भेज दिया गया है।" : ""} कोई और बात पूछनी हो तो मैं यहीं हूँ।`,
      doneMissed: (you: string) => `${you}माफ़ कीजिए, इस बार हमारे सीनियर अधिकारी फ़ोन पर नहीं आ पाए। हमारी टीम जल्द आपसे संपर्क करेगी। कुछ और मदद चाहिए तो बताइए, मैं यहीं हूँ।`,
      done: (you: string) => `${you}कॉल समाप्त हुई। कुछ और मदद चाहिए तो बताइए, मैं यहीं हूँ।`,
      notAnswered: (you: string, wait: string) =>
        `${you}लगता है आप कॉल नहीं उठा पाए। फिर से बात करनी हो तो ${wait ? `${wait} बाद ` : ""}नीचे “फिर से कॉल करें” दबाइए, या मैं आपका कॉल-बैक नोट कर दूँ।`,
      cut: (you: string, wait: string) =>
        `${you}आपने कॉल काट दी। फिर से बात करनी हो तो ${wait ? `${wait} बाद ` : ""}नीचे “फिर से कॉल करें” दबाइए, या मैं आपका कॉल-बैक नोट कर दूँ।`,
      wait: (s: number) => (s >= 60 ? `${Math.ceil(s / 60)} मिनट` : `${s} सेकंड`),
      you: (name?: string) => (name ? `${name.split(/\s+/)[0]} जी, ` : ""),
    },
  },
  en: {
    callNow: "📞 Call me now",
    callback: "🕑 Note a call back",
    callbackAsk: "I'd like a call back",
    confirm: (last4: string) => `Call you now on …${last4}?`,
    yesCall: "Yes, call me",
    otherNumber: "Another number",
    numberLabel: "Your 10-digit mobile number",
    sendOtp: "Send OTP on WhatsApp",
    otpLabel: (last4: string) => `The 6-digit OTP sent on WhatsApp to …${last4}`,
    verifyCall: "Verify and call me",
    resend: "Send the OTP again",
    badNumber: "Please enter a valid 10-digit mobile number.",
    badOtp: "Please enter the 6-digit OTP.",
    working: "One moment…",
    state: {
      ringing: (last4: string) => `📞 We're calling your phone (…${last4}) — please pick up.`,
      answered: "✅ Connected — Garima is putting you through to our team.",
      connecting: "🎵 Connecting you to a senior… please stay on the line.",
      team: "✅ You're talking with our team.",
      "missed-team": "Our seniors are busy right now — your call back has been noted.",
      "done-team": "The call has ended. Thank you for talking with our team.",
      done: "The call has ended. Thank you!",
      "not-answered": "The call wasn't answered.",
      unknown: "Checking the call…",
    } as Record<CallState, string | ((last4: string) => string)>,
    again: "Call me again",
    person: {
      connecting: (p: string) => `🎵 Calling ${p} from our team… please stay on the line.`,
    } as Partial<Record<CallState, (p: string) => string>>,
    who: (p: Person) => `${p.name}${p.designation ? ` (${p.designation})` : ""}`,
    connected: (p: string, clock: string) => `✅ Call connected — you're talking with ${p || "our team"} · ${clock}`,
    disconnected: (p: string, talk: string) => `📴 Call disconnected${p ? ` — talked with ${p}` : ""}${talk ? ` for ${talk}` : ""}.`,
    talk: (s: number) => (s >= 60 ? `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} sec` : ""}` : `${s} sec`),
    say: {
      otp: (last4: string) => `I've sent a 6-digit OTP on WhatsApp to …${last4}. Please type it below — I'll place your call as soon as the number is confirmed.`,
      calling: (last4: string) => `Our call is coming to your phone (…${last4}) now — please pick it up. I'll connect you to our senior officer there.`,
      doneTeam: (you: string, p?: Person, talk?: string) =>
        `${you}you've spoken with ${p ? `${p.name} from our team` : "our team"}${talk ? ` for ${talk}` : ""}. I hope everything is clear now and your problem is solved. I'll share a summary of your conversation here in a moment.`,
      summary: (text: string, whatsapp: boolean) => `Summary of your conversation: ${text}${whatsapp ? " It has been sent to your WhatsApp too." : ""} Anything else? I'm right here.`,
      doneMissed: (you: string) => `${you}I'm sorry, our senior officers couldn't come on the line this time. Our team will contact you soon. Anything else I can help with?`,
      done: (you: string) => `${you}the call has ended. Anything else I can help with? I'm right here.`,
      notAnswered: (you: string, wait: string) =>
        `${you}it looks like you couldn't pick up. To talk, tap “Call me again” below${wait ? ` in ${wait}` : ""}, or I can note a call back.`,
      cut: (you: string, wait: string) => `${you}you cut the call. To talk again, tap “Call me again” below${wait ? ` in ${wait}` : ""}, or I can note a call back.`,
      wait: (s: number) => (s >= 60 ? `${Math.ceil(s / 60)} min` : `${s} sec`),
      you: (name?: string) => (name ? `${name.split(/\s+/)[0]} ji, ` : ""),
    },
  },
};

const post = async (path: string, body: object) => {
  const res = await fetch(`${API}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return res.json().catch(() => null);
};

export default function CallMeCard({
  offer,
  english,
  sessionId,
  name,
  disabled,
  onCallback,
  onSay,
}: {
  offer: { verified: boolean; last4: string; callId?: string; ready?: boolean };
  english: boolean;
  sessionId: () => string;
  name?: string;
  disabled?: boolean;
  onCallback: (text: string) => void;
  /** Garima says this in the chat (aloud too): the OTP sent, the call placed, how it went */
  onSay?: (text: string) => void;
}) {
  const t = english ? TEXT.en : TEXT.hi;
  // (a call already placed, asked for in the voice call: followed from the start)
  const [step, setStep] = useState<Step>(offer.callId ? "calling" : "choose");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [last4, setLast4] = useState(offer.last4);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [callId, setCallId] = useState(offer.callId || "");
  const [state, setState] = useState<CallState>("ringing");
  const [person, setPerson] = useState<Person | null>(null);
  // With the senior: since when (for the running time), how long in all; the summary said after the call
  const [teamSince, setTeamSince] = useState(0);
  // Since when their phone is connected (the running time), whether they cut it, and when they may ask again
  const [connectedSince, setConnectedSince] = useState(0);
  const [cut, setCut] = useState(false);
  const [retryAt, setRetryAt] = useState(0);
  const [teamSeconds, setTeamSeconds] = useState(0);
  const [now, setNow] = useState(0);
  const summarySaidRef = useRef(false);
  // Whether the team didn't pick up at some point, and the line about the end already said
  const missedRef = useRef(false);
  const endSaidRef = useRef(false);
  const alive = useRef(true);
  useEffect(
    () => () => {
      alive.current = false;
    },
    []
  );

  // (the time with the senior, read inside the follow-up below without restarting it)
  const teamSinceRef = useRef(0);
  useEffect(() => {
    teamSinceRef.current = teamSince;
  }, [teamSince]);

  // The running time while their phone is connected, and the wait before another call may be asked for
  useEffect(() => {
    const live = step === "calling" && connectedSince > 0;
    const waiting = step === "over" && retryAt > Date.now();
    if (!live && !waiting) return;
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, [step, connectedSince, retryAt]);

  // After the call: its summary (written a little after it ends), said by Garima once it is there
  useEffect(() => {
    if (step !== "over" || !callId || (state !== "done-team" && state !== "done") || summarySaidRef.current || !onSay) return;
    let stop = false;
    const look = async () => {
      try {
        const res = await fetch(`${API}/chat/call-me/${callId}?session=${encodeURIComponent(sessionId())}`, { cache: "no-store" });
        const data = (await res.json().catch(() => null))?.data;
        if (stop || !alive.current || summarySaidRef.current || !data?.summary) return;
        summarySaidRef.current = true;
        if (data.teamSeconds) setTeamSeconds(data.teamSeconds);
        onSay(t.say.summary(String(data.summary), Boolean(data.whatsapp)));
      } catch {
        // tried again on the next tick
      }
    };
    void look();
    const timer = setInterval(look, 5000);
    // (written within a minute or so; not waited for longer than three)
    const end = setTimeout(() => clearInterval(timer), 3 * 60 * 1000);
    return () => {
      stop = true;
      clearInterval(timer);
      clearTimeout(end);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, callId, state]);

  // The call, followed every few seconds until it is over
  useEffect(() => {
    if (step !== "calling" || !callId) return;
    let stop = false;
    const look = async () => {
      try {
        const res = await fetch(`${API}/chat/call-me/${callId}?session=${encodeURIComponent(sessionId())}`, { cache: "no-store" });
        const data = (await res.json().catch(() => null))?.data;
        if (stop || !alive.current || !data?.status) return;
        setState(data.status);
        if (data.person?.name) setPerson(data.person);
        if (data.status === "team") setTeamSince((since) => since || Date.now());
        if (["answered", "connecting", "team", "missed-team"].includes(data.status)) setConnectedSince((since) => since || Date.now());
        if (data.cut) setCut(true);
        if (typeof data.retrySeconds === "number") setRetryAt(Date.now() + data.retrySeconds * 1000);
        if (data.teamSeconds) setTeamSeconds(data.teamSeconds);
        if (data.status === "missed-team") missedRef.current = true;
        if (["done", "done-team", "not-answered"].includes(data.status)) {
          setStep("over");
          // Garima says how it went (once): talked with whom, or the seniors couldn't come, or not picked up
          if (!endSaidRef.current && onSay) {
            endSaidRef.current = true;
            const you = t.say.you(name);
            const who = data.person?.name ? (data.person as Person) : undefined;
            const talked = data.teamSeconds || (teamSinceRef.current ? Math.round((Date.now() - teamSinceRef.current) / 1000) : 0);
            const wait = data.retrySeconds ? t.say.wait(data.retrySeconds) : "";
            onSay(
              data.status === "done-team"
                ? t.say.doneTeam(you, who, talked ? t.talk(talked) : "")
                : data.status === "not-answered"
                  ? data.cut
                    ? t.say.cut(you, wait)
                    : t.say.notAnswered(you, wait)
                  : missedRef.current
                    ? t.say.doneMissed(you)
                    : data.cut
                      ? t.say.cut(you, wait)
                      : t.say.done(you)
            );
          }
        }
      } catch {
        // tried again on the next tick
      }
    };
    void look();
    const timer = setInterval(look, 3000);
    // (followed for at most 20 minutes)
    const end = setTimeout(() => clearInterval(timer), 20 * 60 * 1000);
    return () => {
      stop = true;
      clearInterval(timer);
      clearTimeout(end);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, callId, sessionId]);

  const callMe = async (number?: string) => {
    setWorking(true);
    setError("");
    try {
      const data = (await post("/chat/call-me", { sessionId: sessionId(), ...(number ? { phone: number } : {}) }))?.data;
      if (!alive.current) return;
      if (data?.ok) {
        setCallId(data.callId);
        setLast4(data.last4 || last4);
        setState("ringing");
        setStep("calling");
        endSaidRef.current = false;
        missedRef.current = false;
        onSay?.(t.say.calling(data.last4 || last4));
      } else if (data?.code === "VERIFY") {
        setStep("number");
        setError("");
      } else setError(data?.message || "The call couldn't be placed right now.");
    } catch {
      setError("The call couldn't be placed right now.");
    } finally {
      if (alive.current) setWorking(false);
    }
  };

  const sendOtp = async () => {
    const digits = phone.replace(/\D/g, "").replace(/^(?:91|0)(?=[6-9]\d{9}$)/, "");
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setError(t.badNumber);
      return;
    }
    setWorking(true);
    setError("");
    try {
      const res = await post("/verify/send-phone-otp", { phone: digits, profile: CALL_OTP_PROFILE, name: name || null, eventName: "MOKSHASEWA" });
      if (!alive.current) return;
      if (res?.success === false) setError(res.message || "The OTP couldn't be sent.");
      else {
        setPhone(digits);
        setLast4(digits.slice(-4));
        setOtp("");
        setStep("otp");
        onSay?.(t.say.otp(digits.slice(-4)));
      }
    } catch {
      setError("The OTP couldn't be sent.");
    } finally {
      if (alive.current) setWorking(false);
    }
  };

  const verifyAndCall = async () => {
    const code = otp.replace(/\D/g, "");
    if (code.length !== 6) {
      setError(t.badOtp);
      return;
    }
    setWorking(true);
    setError("");
    try {
      const res = await post("/verify/verify-phone-otp", { phone, otp: code });
      if (!alive.current) return;
      if (!res?.success) {
        setError(res?.message || "The OTP didn't match.");
        setWorking(false);
        return;
      }
      await callMe(phone);
    } catch {
      setError("The OTP couldn't be checked.");
      setWorking(false);
    }
  };

  const btn =
    "cursor-pointer rounded-full border px-3 py-1.5 text-left text-[12px] leading-tight font-semibold shadow-[0_2px_6px_-3px_rgba(110,40,20,0.35)] transition disabled:cursor-default disabled:opacity-50";
  const primary = `${btn} border-[#8f2433] bg-[linear-gradient(135deg,#8f2433,#6b1420)] text-white hover:brightness-110`;
  const soft = `${btn} border-[#d9a441]/60 bg-[#fffaf1] text-[#6b1420] hover:border-[#d9a441] hover:bg-[#fbecd2]`;
  const input =
    "w-full rounded-[12px] border border-[#ecd3a6] bg-white px-3 py-2 text-[13px] font-medium text-[#4a2a1a] outline-none focus:border-[#8f2433]/50 focus:ring-2 focus:ring-[#8f2433]/10";
  const clock = (ms: number) => {
    const s = Math.max(0, Math.round(ms / 1000));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };
  const said = (s: CallState) => {
    const who = person ? t.who(person) : "";
    // Connected, with the time running; disconnected, with how long they talked
    if (s === "team") return t.connected(who, clock(connectedSince ? (now || Date.now()) - connectedSince : 0)).replace(/ · [\d:]+$/, "");
    if (s === "done-team") {
      const talked = teamSeconds || (teamSince ? Math.round(((now || Date.now()) - teamSince) / 1000) : 0);
      return t.disconnected(who, talked ? t.talk(talked) : "");
    }
    // (with the senior's name, once it is known)
    const named = person ? t.person[s] : undefined;
    if (named && person) return named(t.who(person));
    const line = t.state[s] ?? t.state.unknown;
    return typeof line === "function" ? line(last4) : line;
  };

  return (
    <div className="mt-2 rounded-[14px] border border-[#d9a441]/60 bg-[#fffaf1] p-2.5 shadow-[0_6px_14px_-10px_rgba(110,40,20,0.45)]">
      {step === "choose" && (
        <div className="flex flex-wrap gap-1.5">
          <button type="button" disabled={disabled || working} onClick={() => (offer.verified ? setStep("confirm") : setStep("number"))} className={primary}>
            {t.callNow}
          </button>
          <button type="button" disabled={disabled} onClick={() => onCallback(t.callbackAsk)} className={soft}>
            {t.callback}
          </button>
        </div>
      )}

      {step === "confirm" && (
        <div className="space-y-2">
          <p className="text-[12.5px] font-semibold text-[#4a2a1a]">{t.confirm(last4)}</p>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" disabled={working} onClick={() => callMe()} className={primary}>
              {working ? t.working : t.yesCall}
            </button>
            <button type="button" disabled={working} onClick={() => setStep("number")} className={soft}>
              {t.otherNumber}
            </button>
          </div>
        </div>
      )}

      {step === "number" && (
        <div className="space-y-2">
          <label className="block text-[11.5px] font-semibold text-[#6b1420]">{t.numberLabel}</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendOtp()} inputMode="tel" maxLength={14} placeholder="98XXXXXXXX" className={input} />
          <button type="button" disabled={working} onClick={sendOtp} className={primary}>
            {working ? t.working : t.sendOtp}
          </button>
        </div>
      )}

      {step === "otp" && (
        <div className="space-y-2">
          <label className="block text-[11.5px] font-semibold text-[#6b1420]">{t.otpLabel(last4)}</label>
          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            onKeyDown={(e) => e.key === "Enter" && verifyAndCall()}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="______"
            className={`${input} tracking-[0.4em]`}
          />
          <div className="flex flex-wrap gap-1.5">
            <button type="button" disabled={working} onClick={verifyAndCall} className={primary}>
              {working ? t.working : t.verifyCall}
            </button>
            <button type="button" disabled={working} onClick={sendOtp} className={soft}>
              {t.resend}
            </button>
          </div>
        </div>
      )}

      {(step === "calling" || step === "over") && (
        <div className="space-y-2">
          <p className="flex items-center gap-2 text-[12.5px] font-semibold text-[#4a2a1a]">
            {step === "calling" && (
              // Connected: a green dot that pulses; ringing: amber
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${connectedSince ? "bg-[#22c55e]" : "bg-[#f59e0b]"}`} />
                <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${connectedSince ? "bg-[#16a34a]" : "bg-[#f59e0b]"}`} />
              </span>
            )}
            <span className="min-w-0 flex-1">{said(state)}</span>
            {step === "calling" && connectedSince > 0 && (
              <span className="shrink-0 rounded-full bg-[#dcfce7] px-2 py-0.5 font-mono text-[11px] font-bold text-[#166534] tabular-nums">
                {clock((now || Date.now()) - connectedSince)}
              </span>
            )}
          </p>
          {step === "over" && (state === "not-answered" || (state === "done" && cut)) && (
            <div className="flex flex-wrap gap-1.5">
              <button type="button" disabled={working || retryAt > (now || Date.now())} onClick={() => callMe()} className={primary}>
                {working ? t.working : retryAt > (now || Date.now()) ? `${t.again} (${clock(retryAt - (now || Date.now()))})` : t.again}
              </button>
              <button type="button" onClick={() => onCallback(t.callbackAsk)} className={soft}>
                {t.callback}
              </button>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="mt-2 space-y-1.5">
          <p className="text-[11.5px] font-semibold text-red-700">{error}</p>
          {step !== "number" && step !== "otp" && (
            <button type="button" onClick={() => onCallback(t.callbackAsk)} className={soft}>
              {t.callback}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
