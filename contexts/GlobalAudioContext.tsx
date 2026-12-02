"use client";

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";

interface MokshaAudioWindow extends Window {
  __MOKSHA_BG_AUDIO__?: HTMLAudioElement;
  __MOKSHA_PAUSE_BG_MUSIC__?: () => void;
  __MOKSHA_RESUME_BG_MUSIC__?: () => void;
  __MOKSHA_IS_AAROHI_SPEAKING__?: boolean;
  __MOKSHA_CHAT_OPEN__?: boolean;
  __MOKSHA_VOICE_ACTIVE__?: boolean;
  __MOKSHA_INTRO_ACTIVE__?: boolean;
}

interface AudioContextType {
  isMusicOn: boolean;
  toggleMusic: () => void;
}

const AudioContext = createContext<AudioContextType>({
  isMusicOn: false,
  toggleMusic: () => {},
});

export const useGlobalAudio = () => useContext(AudioContext);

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
  const pausedForVoiceRef = useRef({ chat: false, voice: false, mic: false, intro: false });

  const activeSrc = audioUrl?.trim() || "/audio/moksha-bg-audio.mp3";

  const isVoiceActive = useCallback(() => {
    if (typeof window === "undefined") return false;
    const w = window as MokshaAudioWindow;
    if (w.__MOKSHA_IS_AAROHI_SPEAKING__ || w.__MOKSHA_CHAT_OPEN__ || w.__MOKSHA_VOICE_ACTIVE__ || w.__MOKSHA_INTRO_ACTIVE__) {
      return true;
    }
    const holds = pausedForVoiceRef.current;
    if (holds.chat || holds.voice || holds.mic || holds.intro) return true;
    if (window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) return true;
    try {
      const media = document.querySelectorAll("audio, video");
      for (let i = 0; i < media.length; i++) {
        const m = media[i] as HTMLMediaElement;
        if (m.id === "moksha-global-bg-audio") continue;
        if (m.tagName === "AUDIO" && !m.paused && !m.ended) {
          return true;
        }
        if (m.tagName === "VIDEO" && !m.paused && !m.ended && !m.muted) {
          return true;
        }
      }
    } catch {}
    return false;
  }, []);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isVoiceActive()) {
      audio.pause();
      setIsMusicOn(false);
      return;
    }

    if (audio.paused || audio.muted) {
      explicitlyPausedRef.current = false;
      audio.muted = false;
      audio
        .play()
        .then(() => {
          if (isVoiceActive() || explicitlyPausedRef.current) {
            audio.pause();
            setIsMusicOn(false);
            return;
          }
          setIsMusicOn(true);
        })
        .catch((e) => console.log("Audio play error:", e));
    } else {
      explicitlyPausedRef.current = true;
      audio.pause();
      setIsMusicOn(false);
    }
  }, [isVoiceActive]);

  useEffect(() => {
    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio();
      audio.id = "moksha-global-bg-audio";
      audio.preload = "auto";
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
      if (wasPlaying && !explicitlyPausedRef.current && !isVoiceActive()) {
        audio.play().catch(() => {});
      }
    }

    const INTERACTION_EVENTS = [
      "pointerdown",
      "mousedown",
      "touchstart",
      "touchend",
      "click",
      "scroll",
      "wheel",
      "keydown",
    ];

    const cleanup = () => {
      INTERACTION_EVENTS.forEach((ev) => {
        window.removeEventListener(ev, unmuteOnInteraction, true);
        document.removeEventListener(ev, unmuteOnInteraction, true);
      });
    };

    const attachInteractionListeners = () => {
      cleanup();
      INTERACTION_EVENTS.forEach((ev) => {
        window.addEventListener(ev, unmuteOnInteraction, { capture: true, passive: true });
        document.addEventListener(ev, unmuteOnInteraction, { capture: true, passive: true });
      });
    };

    const tryResumeAudio = () => {
      const current = audioRef.current || (document.getElementById("moksha-global-bg-audio") as HTMLAudioElement | null);
      if (!current || explicitlyPausedRef.current || isVoiceActive()) return;
      current.muted = false;
      if (current.paused) {
        current
          .play()
          .then(() => {
            if (explicitlyPausedRef.current || isVoiceActive()) {
              current.pause();
              setIsMusicOn(false);
              return;
            }
            setIsMusicOn(true);
            cleanup();
          })
          .catch(() => {
            attachInteractionListeners();
          });
      } else {
        setIsMusicOn(true);
        cleanup();
      }
    };

    if (typeof window !== "undefined") {
      const w = window as MokshaAudioWindow;
      w.__MOKSHA_BG_AUDIO__ = audio;
      w.__MOKSHA_PAUSE_BG_MUSIC__ = () => {
        w.__MOKSHA_IS_AAROHI_SPEAKING__ = true;
        const current = audioRef.current || (document.getElementById("moksha-global-bg-audio") as HTMLAudioElement);
        if (current && !current.paused) {
          current.pause();
        }
        setIsMusicOn(false);
      };
      w.__MOKSHA_RESUME_BG_MUSIC__ = () => {
        w.__MOKSHA_IS_AAROHI_SPEAKING__ = false;
        tryResumeAudio();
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
      if (explicitlyPausedRef.current || isVoiceActive() || (audioRef.current && (audioRef.current.paused || audioRef.current.muted))) {
        setIsMusicOn(false);
      }
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    // Global listener: whenever ANY non-background audio or unmuted video plays, immediately pause bg music
    const onAnyAudioPlay = (e: Event) => {
      const target = e.target as HTMLMediaElement;
      if (!target || target.id === "moksha-global-bg-audio") return;
      if (target.tagName === "AUDIO") {
        (window as MokshaAudioWindow).__MOKSHA_IS_AAROHI_SPEAKING__ = true;
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
        }
        setIsMusicOn(false);
      } else if (target.tagName === "VIDEO" && !target.muted) {
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
        }
        setIsMusicOn(false);
      }
    };

    const onAnyAudioEnd = (e: Event) => {
      const target = e.target as HTMLMediaElement;
      if (!target || target.id === "moksha-global-bg-audio") return;
      if (target.tagName === "AUDIO") {
        setTimeout(() => {
          if (!isVoiceActive()) {
            (window as MokshaAudioWindow).__MOKSHA_IS_AAROHI_SPEAKING__ = false;
            tryResumeAudio();
          }
        }, 150);
      } else if (target.tagName === "VIDEO") {
        setTimeout(() => {
          if (!isVoiceActive()) {
            tryResumeAudio();
          }
        }, 150);
      }
    };

    const onAnyVolumeChange = (e: Event) => {
      const target = e.target as HTMLMediaElement;
      if (!target || target.id === "moksha-global-bg-audio") return;
      if (target.tagName === "VIDEO" && !target.paused && !target.muted) {
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
        }
        setIsMusicOn(false);
      }
    };

    window.addEventListener("play", onAnyAudioPlay, true);
    window.addEventListener("ended", onAnyAudioEnd, true);
    window.addEventListener("pause", onAnyAudioEnd, true);
    window.addEventListener("volumechange", onAnyVolumeChange, true);

    const handleVoiceHold = (reason: "chat" | "voice" | "mic" | "intro", on: boolean) => {
      pausedForVoiceRef.current[reason] = on;
      const held = on || isVoiceActive();
      const currentAudio = audioRef.current;
      if (!currentAudio) return;

      if (held) {
        if (!currentAudio.paused) {
          currentAudio.pause();
        }
        setIsMusicOn(false);
      } else if (!explicitlyPausedRef.current && !isVoiceActive()) {
        tryResumeAudio();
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

    function unmuteOnInteraction(e: Event) {
      if (explicitlyPausedRef.current || isVoiceActive()) return;
      const target = e.target as Element | null;
      if (target?.closest?.(".sv-bot, .mv-actions, .mv-bot, .vb-bot, .vb-actions, [data-moksha-chatbot]")) {
        return;
      }
      const currentAudio = audioRef.current;
      if (!currentAudio) return;

      currentAudio.muted = false;
      if (currentAudio.paused) {
        currentAudio
          .play()
          .then(() => {
            if (explicitlyPausedRef.current || isVoiceActive()) {
              currentAudio.pause();
              setIsMusicOn(false);
              return;
            }
            setIsMusicOn(true);
            cleanup();
          })
          .catch(() => {});
      } else {
        setIsMusicOn(true);
        cleanup();
      }
    }

    // 1. Immediately attempt unmuted autoplay when website opens (unless chatbot intro/chat is active)
    if (isVoiceActive()) {
      if (!audio.paused) {
        audio.pause();
      }
      attachInteractionListeners();
    } else {
      audio.muted = false;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (explicitlyPausedRef.current || isVoiceActive()) {
              audio?.pause();
              setIsMusicOn(false);
              return;
            }
            setIsMusicOn(true);
          })
          .catch(() => {
            // If browser restricts unmuted autoplay before user interaction:
            // Pre-buffer muted only when chatbot intro/chat is not active
            if (!explicitlyPausedRef.current && !isVoiceActive() && audio) {
              audio.muted = true;
              audio.play().catch(() => {});
            }

            // Unmute on the very first user interaction outside the chatbot
            attachInteractionListeners();
          });
      }
    }

    return () => {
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
  }, [activeSrc, isVoiceActive]);

  return (
    <AudioContext.Provider value={{ isMusicOn, toggleMusic }}>
      {children}
    </AudioContext.Provider>
  );
}
