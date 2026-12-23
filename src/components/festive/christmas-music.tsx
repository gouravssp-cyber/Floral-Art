"use client";

import { useEffect, useRef, useState } from "react";
import { Music, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

const SRC = "/festive/jingle-bells.mp3";
const STORAGE_KEY = "fa-music";
/** Fired by the Christmas intro's "Enter website" click (a user gesture, so the browser allows sound). */
export const MUSIC_START_EVENT = "fa-music-start";

/**
 * Background Christmas music. Browsers never allow sound before the visitor interacts, so it starts
 * on "Enter website" in the intro or with this button; the choice is remembered on their device and,
 * if it was on, it resumes on their first tap/key on later pages. Pauses while the tab is hidden.
 * The file is only downloaded once music starts (preload none), so it never slows the page.
 */
export function ChristmasMusic({ className }: { className?: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wantRef = useRef(false); // the visitor wants music on
  const toggleRef = useRef<() => void>(() => undefined);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.src = SRC;
    audio.preload = "none";
    audio.loop = true;
    audio.volume = 0.3;
    audioRef.current = audio;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    const save = (v: "on" | "off") => {
      try {
        localStorage.setItem(STORAGE_KEY, v);
      } catch {
        // storage blocked — the choice just isn't remembered
      }
    };
    const start = () => {
      wantRef.current = true;
      audio.play().catch(() => {
        // Not allowed yet (no interaction on this page) — try again on the first tap or key press.
        const retry = () => {
          if (wantRef.current) void audio.play().catch(() => undefined);
        };
        window.addEventListener("pointerdown", retry, { once: true });
        window.addEventListener("keydown", retry, { once: true });
      });
    };

    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      saved = null;
    }
    if (saved === "on") start();
    setReady(true);

    // "Enter website" in the intro starts it, unless this visitor switched music off before.
    const onIntroEnter = () => {
      if (saved === "off") return;
      save("on");
      start();
    };
    window.addEventListener(MUSIC_START_EVENT, onIntroEnter);

    const onVisibility = () => {
      if (document.hidden) audio.pause();
      else if (wantRef.current) void audio.play().catch(() => undefined);
    };
    document.addEventListener("visibilitychange", onVisibility);

    toggleRef.current = () => {
      if (wantRef.current) {
        wantRef.current = false;
        audio.pause();
        saved = "off";
        save("off");
      } else {
        saved = "on";
        save("on");
        start();
      }
    };

    return () => {
      wantRef.current = false;
      audio.pause();
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      window.removeEventListener(MUSIC_START_EVENT, onIntroEnter);
      document.removeEventListener("visibilitychange", onVisibility);
      audio.src = "";
    };
  }, []);

  if (!ready) return null;

  return (
    <button
      type="button"
      onClick={() => toggleRef.current()}
      aria-pressed={playing}
      aria-label={playing ? "Pause Christmas music" : "Play Christmas music"}
      title={playing ? "Pause music" : "Play Christmas music"}
      className={cn(
        "fixed bottom-5 z-40 grid size-11 place-items-center rounded-full border shadow-md transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary print:hidden",
        playing ? "border-primary bg-primary text-primary-foreground" : "border-line bg-white text-primary",
        className,
      )}
    >
      {playing ? <Music className="size-5 motion-safe:animate-pulse" aria-hidden /> : <VolumeX className="size-5" aria-hidden />}
    </button>
  );
}
