"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "da_navidad_music_on";
const AUDIO_SRC = "/audio/navidad-instrumental.mp3";
const VOLUME = 0.22;

export default function ChristmasMusicToggle() {
  const pathname = usePathname();
  const onExperiencia = pathname.startsWith("/experiencia-wow");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.volume = VOLUME;
    audio.preload = "none";
    audioRef.current = audio;
    setReady(true);

    return () => {
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "1") {
      setOn(true);
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !ready) return;

    if (on) {
      void audio.play().catch(() => {
        setOn(false);
        window.localStorage.setItem(STORAGE_KEY, "0");
      });
      window.localStorage.setItem(STORAGE_KEY, "1");
    } else {
      audio.pause();
      audio.currentTime = 0;
      window.localStorage.setItem(STORAGE_KEY, "0");
    }
  }, [on, ready]);

  const toggle = useCallback(() => {
    setOn((prev) => !prev);
  }, []);

  return (
    <button
      type="button"
      onClick={toggle}
      className={`fixed z-[548] flex h-11 w-11 items-center justify-center rounded-full border border-gold/35 bg-theme-card/95 text-lg shadow-lg backdrop-blur-sm transition hover:border-gold ${
        onExperiencia
          ? "bottom-[5.35rem] left-3 right-auto sm:bottom-[5.5rem]"
          : "bottom-24 right-4 sm:bottom-28 sm:right-6"
      }`}
      aria-pressed={on}
      aria-label={on ? "Pausar música navideña" : "Activar música navideña"}
      title={on ? "Música: on" : "Música navideña"}
    >
      {on ? "🔊" : "🎵"}
    </button>
  );
}