"use client";

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";

interface AudioContextType {
  isMusicOn: boolean;
  toggleMusic: () => void;
}

const AudioContext = createContext<AudioContextType>({
  isMusicOn: false,
  toggleMusic: () => {},
});

export const useGlobalAudio = () => useContext(AudioContext);

type MokshaWindow = Window & {
  __MOKSHA_IS_AAROHI_SPEAKING__?: boolean;
  __MOKSHA_INTRO_ACTIVE__?: boolean;
  __MOKSHA_CHAT_OPEN__?: boolean;
  __MOKSHA_VOICE_ACTIVE__?: boolean;
  __MOKSHA_BG_AUDIO__?: HTMLAudioElement;
  __MOKSHA_PAUSE_BG_MUSIC__?: () => void;
  __MOKSHA_RESUME_BG_MUSIC__?: () => void;
};

/* Garima's intro video (pending or playing), her voice, or the chat window open: the background music waits for them.
   ChatbotLauncher sets these flags — read here rather than only listened for, since the launcher (a child) announces
   its intro before this provider's effect has started listening, and the flags survive the effect running again. */
const chatbotHoldsMusic = () => {
  if (typeof window === "undefined") return false;
  const w = window as MokshaWindow;
  return Boolean(w.__MOKSHA_IS_AAROHI_SPEAKING__ || w.__MOKSHA_INTRO_ACTIVE__ || w.__MOKSHA_CHAT_OPEN__ || w.__MOKSHA_VOICE_ACTIVE__);
};

/** Another audio, or a video with its sound on (Garima's intro, her video call), playing or starting */
const isOtherSound = (el: EventTarget | null): el is HTMLMediaElement => {
  const media = el as HTMLMediaElement | null;
  if (!media || media.id === "moksha-global-bg-audio") return false;
  return media.tagName === "AUDIO" || (media.tagName === "VIDEO" && !media.muted);
};

const UNMUTE_EVENTS = ["pointerdown", "mousedown", "touchstart", "touchend", "click", "scroll", "wheel", "keydown"];

export function GlobalAudioProvider({
  children,
  audioUrl,
}: {
  children: React.ReactNode;
  audioUrl?: string;
}) {
  const [isMusicOn, setIsMusicOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const explicitlyPausedRef = useRef<boolean>(false);

  const activeSrc = audioUrl?.trim() || "/audio/moksha-bg-audio.mp3";

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (chatbotHoldsMusic()) {
      audio.pause();
      setIsMusicOn(false);
      return;
    }

    if (isMusicOn || (!audio.paused && !audio.muted)) {
      explicitlyPausedRef.current = true;
      audio.pause();
      setIsMusicOn(false);
    } else {
      explicitlyPausedRef.current = false;
      audio.muted = false;
      audio
        .play()
        .then(() => {
          // Garima began speaking (or the chat opened) while the play was starting: the music waits for her
          if (chatbotHoldsMusic() || explicitlyPausedRef.current) {
            audio.pause();
            setIsMusicOn(false);
            return;
          }
          setIsMusicOn(true);
        })
        .catch((e) => console.log("Audio play error:", e));
    }
  }, [isMusicOn]);

  useEffect(() => {
    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio();
      audio.id = "moksha-global-bg-audio";
      // Nothing is downloaded until the music actually plays (it used to fetch the whole file on every page open,
      // taking the bandwidth the page's own images needed on mobile data)
      audio.preload = "none";
      audio.src = activeSrc;
      audio.loop = true;
      audio.volume = 0.35;
      audioRef.current = audio;
      try {
        if (typeof document !== "undefined" && !document.getElementById("moksha-global-bg-audio")) {
          document.body.appendChild(audio);
        }
      } catch {}
    } else if (audio.src !== activeSrc && !audio.src.endsWith(activeSrc)) {
      const wasPlaying = !audio.paused && !audio.muted;
      audio.src = activeSrc;
      try {
        audio.load();
      } catch {}
      if (wasPlaying && !explicitlyPausedRef.current && !chatbotHoldsMusic()) {
        audio.play().catch(() => {});
      }
    }

    // Coordinate with chatbot intro, voice, chat window & microphone so music pauses for all of them
    const pausedForVoiceRef = { chat: false, voice: false, mic: false, intro: false };
    const isVoiceActive = () => {
      if (typeof window === "undefined") return false;
      if (chatbotHoldsMusic()) return true;
      if (pausedForVoiceRef.chat || pausedForVoiceRef.voice || pausedForVoiceRef.mic || pausedForVoiceRef.intro) return true;
      if (window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) return true;
      try {
        const media = document.querySelectorAll("audio, video");
        for (let i = 0; i < media.length; i++) {
          const m = media[i] as HTMLMediaElement;
          if (isOtherSound(m) && !m.paused && m.currentTime > 0) {
            return true;
          }
        }
      } catch {}
      return false;
    };

    if (typeof window !== "undefined") {
      (window as MokshaWindow).__MOKSHA_BG_AUDIO__ = audio;
      (window as MokshaWindow).__MOKSHA_PAUSE_BG_MUSIC__ = () => {
        (window as MokshaWindow).__MOKSHA_IS_AAROHI_SPEAKING__ = true;
        const current = audioRef.current || (document.getElementById("moksha-global-bg-audio") as HTMLAudioElement);
        if (current && !current.paused) {
          current.pause();
        }
        setIsMusicOn(false);
      };
      (window as MokshaWindow).__MOKSHA_RESUME_BG_MUSIC__ = () => {
        (window as MokshaWindow).__MOKSHA_IS_AAROHI_SPEAKING__ = false;
        if (explicitlyPausedRef.current) return;
        if (isVoiceActive()) return;
        const current = audioRef.current || (document.getElementById("moksha-global-bg-audio") as HTMLAudioElement);
        if (current && current.paused) {
          current.play().then(() => setIsMusicOn(true)).catch(() => {});
        }
      };
    }

    const onPlay = () => {
      if (isVoiceActive()) {
        audioRef.current?.pause();
        setIsMusicOn(false);
        return;
      }
      if (!audioRef.current?.muted) {
        setIsMusicOn(true);
      }
    };
    const onPause = () => {
      if (explicitlyPausedRef.current || (audioRef.current && (audioRef.current.paused || audioRef.current.muted))) {
        setIsMusicOn(false);
      }
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    // Global listener: whenever any other audio, or a video with sound (Garima's intro), plays, pause bg music at once
    const onAnyAudioPlay = (e: Event) => {
      if (isOtherSound(e.target)) {
        (window as MokshaWindow).__MOKSHA_IS_AAROHI_SPEAKING__ = true;
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
        }
        setIsMusicOn(false);
      }
    };

    const onAnyAudioEnd = (e: Event) => {
      const target = e.target as HTMLMediaElement;
      // (a video is muted before it is held still — her namaste — so any video ending or pausing counts here)
      if (target && target.id !== "moksha-global-bg-audio" && (target.tagName === "AUDIO" || target.tagName === "VIDEO")) {
        setTimeout(() => {
          /* The flag goes first: isVoiceActive() reads it too, so checked before it was cleared it never cleared, and the
             music (and the navbar's music button) stayed off for good after the first sound. A sound still playing is
             found by isVoiceActive()'s own look at the page's audio and video. */
          (window as MokshaWindow).__MOKSHA_IS_AAROHI_SPEAKING__ = false;
          if (!isVoiceActive() && !explicitlyPausedRef.current && audioRef.current && audioRef.current.paused) {
            audioRef.current.play().then(() => setIsMusicOn(true)).catch(() => {});
          }
        }, 150);
      }
    };

    window.addEventListener("play", onAnyAudioPlay, true);
    window.addEventListener("ended", onAnyAudioEnd, true);
    window.addEventListener("pause", onAnyAudioEnd, true);

    // A video already playing muted that gets its sound on (no new "play" event for it): the music pauses as well
    const onAnyVolumeChange = (e: Event) => {
      const target = e.target as HTMLMediaElement;
      if (isOtherSound(target) && target.tagName === "VIDEO" && !target.paused) {
        if (audioRef.current && !audioRef.current.paused) audioRef.current.pause();
        setIsMusicOn(false);
      }
    };
    window.addEventListener("volumechange", onAnyVolumeChange, true);

    const handleVoiceHold = (reason: "chat" | "voice" | "mic" | "intro", on: boolean) => {
      pausedForVoiceRef[reason] = on;
      const held = on || isVoiceActive();
      const currentAudio = audioRef.current;
      if (!currentAudio) return;

      if (held) {
        if (!currentAudio.paused) {
          currentAudio.pause();
        }
        setIsMusicOn(false);
      } else if (!explicitlyPausedRef.current && currentAudio.paused && !isVoiceActive()) {
        currentAudio.play().then(() => setIsMusicOn(true)).catch(() => {});
      }
    };

    const onChat = (e: Event) => handleVoiceHold("chat", Boolean((e as CustomEvent<{ open?: boolean }>).detail?.open));
    const onVoice = (e: Event) => handleVoiceHold("voice", Boolean((e as CustomEvent<{ speaking?: boolean }>).detail?.speaking));
    const onMic = (e: Event) => handleVoiceHold("mic", Boolean((e as CustomEvent<{ listening?: boolean }>).detail?.listening));
    const onIntro = (e: Event) => handleVoiceHold("intro", Boolean((e as CustomEvent<{ active?: boolean }>).detail?.active));

    window.addEventListener("moksha:chat", onChat);
    window.addEventListener("moksha:voice", onVoice);
    window.addEventListener("moksha:mic", onMic);
    window.addEventListener("moksha:intro", onIntro);

    const cleanup = () => {
      UNMUTE_EVENTS.forEach((ev) => {
        window.removeEventListener(ev, unmuteOnInteraction, true);
        document.removeEventListener(ev, unmuteOnInteraction, true);
      });
    };

    const unmuteOnInteraction = (e: Event) => {
      if (explicitlyPausedRef.current || isVoiceActive()) return;
      /* A tap on Garima or her "Chat here" opens the chat (or starts her intro), and a tap on the navbar music
         button is handled directly by toggleMusic — don't auto-start in capture phase before toggleMusic runs */
      if ((e.target as Element | null)?.closest?.("[data-moksha-chatbot], [data-moksha-music-toggle]")) return;
      const currentAudio = audioRef.current;
      if (!currentAudio) return;

      currentAudio.muted = false;
      if (currentAudio.paused) {
        currentAudio
          .play()
          .then(() => {
            setIsMusicOn(true);
            cleanup();
          })
          .catch(() => {});
      } else {
        setIsMusicOn(true);
        cleanup();
      }
    };

    const listenForInteraction = () => {
      UNMUTE_EVENTS.forEach((ev) => {
        window.addEventListener(ev, unmuteOnInteraction, { capture: true, passive: true });
        document.addEventListener(ev, unmuteOnInteraction, { capture: true, passive: true });
      });
    };

    // 1. Attempt unmuted autoplay once the page has finished loading (so the music never competes with the page's
    //    own images) — unless Garima's intro (or the chat) is on: then the music waits, and starts once they are over
    //    (handleVoiceHold), or on the first tap after
    const attemptAutoplay = () => {
      if (!audio) return;
      audio.muted = false;
      if (isVoiceActive() || explicitlyPausedRef.current) {
        if (!audio.paused) audio.pause();
        setIsMusicOn(false);
        listenForInteraction();
        return;
      }
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (explicitlyPausedRef.current || audio.paused) return;
            setIsMusicOn(true);
          })
          .catch(() => {
            // The browser wants a tap before sound: the music starts on the first tap (unmuteOnInteraction). It is not
            // played muted in the meantime — that streamed the whole file for visitors who never hear it.
            listenForInteraction();
          });
      }
    };
    const onPageLoaded = () => attemptAutoplay();
    if (document.readyState === "complete") attemptAutoplay();
    else window.addEventListener("load", onPageLoaded, { once: true });

    return () => {
      window.removeEventListener("load", onPageLoaded);
      cleanup();
      window.removeEventListener("moksha:chat", onChat);
      window.removeEventListener("moksha:voice", onVoice);
      window.removeEventListener("moksha:mic", onMic);
      window.removeEventListener("moksha:intro", onIntro);
      window.removeEventListener("play", onAnyAudioPlay, true);
      window.removeEventListener("ended", onAnyAudioEnd, true);
      window.removeEventListener("pause", onAnyAudioEnd, true);
      window.removeEventListener("volumechange", onAnyVolumeChange, true);
      audio?.removeEventListener("play", onPlay);
      audio?.removeEventListener("pause", onPause);
    };
  }, [activeSrc]);

  return (
    <AudioContext.Provider value={{ isMusicOn, toggleMusic }}>
      {children}
    </AudioContext.Provider>
  );
}
