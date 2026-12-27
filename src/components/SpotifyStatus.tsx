"use client";

import type { SpotifyPresence } from "@/lib/lanyard";
import { cn } from "@/lib/utils";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

function PlaybackProgress({ start, end }: { start: number; end: number }) {
  const [now, setNow] = useState(() => Date.now());
  const fillRef = useRef<HTMLSpanElement>(null);
  const duration = end - start;
  const elapsed = Math.max(0, Math.min(now, end) - start);

  useEffect(() => {
    const fill = fillRef.current;
    if (!fill) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation: Animation | undefined;
    let timer: number | undefined;

    function update(current = Date.now()) {
      setNow(current);
      if (current < end) {
        const nextUpdate = current < start ? start : end;
        timer = window.setTimeout(update, Math.min(1000, nextUpdate - current));
      }
    }

    const sync = () => {
      window.clearTimeout(timer);
      animation?.cancel();
      animation = undefined;
      if (document.hidden) return;

      const current = Date.now();
      update(current);
      if (!reducedMotion.matches && current < end) {
        animation = fill.animate(
          [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
          {
            duration,
            delay: start - current,
            fill: "both",
            easing: "linear",
          },
        );
      }
    };

    sync();
    document.addEventListener("visibilitychange", sync);
    reducedMotion.addEventListener("change", sync);
    return () => {
      window.clearTimeout(timer);
      animation?.cancel();
      document.removeEventListener("visibilitychange", sync);
      reducedMotion.removeEventListener("change", sync);
    };
  }, [start, end, duration]);

  return (
    <>
      <progress
        aria-label="Spotify 播放進度"
        max={duration}
        value={elapsed}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className="bg-accent pointer-events-none absolute inset-x-0 bottom-0 mx-3.5 h-0.5"
      >
        <span
          ref={fillRef}
          className="bg-foreground block h-full origin-left"
          style={{ transform: `scaleX(${elapsed / duration})` }}
        />
      </span>
    </>
  );
}

interface SpotifyStatusProps {
  className?: string;
}

export function SpotifyStatus({ className }: SpotifyStatusProps) {
  const [playback, setPlayback] = useState<
    SpotifyPresence["spotify"] | "unavailable"
  >();
  const labelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const events = new EventSource("/api/spotify");
    events.onmessage = (event) => {
      const status: SpotifyPresence = JSON.parse(event.data);
      setPlayback(status.listening_to_spotify ? status.spotify : null);
    };
    events.onerror = () => setPlayback("unavailable");
    return () => events.close();
  }, []);

  const isLoading = playback === undefined;
  const track = typeof playback === "object" ? playback : null;
  const start = track?.timestamps?.start;
  const end = track?.timestamps?.end;
  const hasProgress =
    typeof start === "number" &&
    typeof end === "number" &&
    end > start &&
    Number.isFinite(end - start);
  const trackId = track?.track_id;
  const href =
    trackId && /^[a-z\d]+$/i.test(trackId)
      ? `https://open.spotify.com/track/${trackId}`
      : undefined;
  const title = track ? track.song || "播放中" : "Spotify";
  let detail = "目前未播放";
  if (track)
    detail =
      track.artist?.replace(/\s*;\s*/g, ", ") ||
      (track.song ? "播放中" : "曲目資訊未提供");
  else if (playback === "unavailable") detail = "狀態暫不可用";

  useLayoutEffect(() => {
    const label = labelRef.current;
    const badge = label?.parentElement;
    const slot = badge?.parentElement;
    if (isLoading || !label || !badge || !slot) return;

    const range = document.createRange();
    const lines = label.querySelectorAll("p");
    const measure = () => {
      let textWidth = 0;
      for (const line of lines) {
        range.selectNodeContents(line);
        textWidth = Math.max(textWidth, range.getBoundingClientRect().width);
      }
      const available =
        slot.clientWidth - (badge.offsetWidth - label.offsetWidth);
      label.style.width = `${Math.max(0, Math.min(Math.ceil(textWidth), available))}px`;
    };

    const observer = new ResizeObserver(measure);
    observer.observe(slot);
    document.fonts.addEventListener("loadingdone", measure);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, [isLoading, title, detail]);

  return (
    <div
      role="status"
      aria-busy={isLoading}
      className={cn("flex w-52 max-w-full min-w-0", className)}
    >
      <a
        {...(href
          ? { href, target: "_blank", rel: "noopener noreferrer" }
          : undefined)}
        className={cn(
          "bg-muted relative inline-flex min-h-12 w-fit min-w-0 items-center gap-1 overflow-hidden rounded-full py-1 pr-3.5 pl-2",
          href &&
            "hover:bg-accent focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-2",
        )}
      >
        <svg viewBox="0 0 32 32" aria-hidden="true" className="size-8 shrink-0">
          <circle cx="16" cy="16" r="13" fill="currentColor" />
          <path
            d="M9 13c4.8-1.5 10.4-.9 14.5 1.6M10.5 17c3.9-1.2 8.6-.7 12 1.3M12 20.7c3-.8 6.5-.5 9.2 1"
            fill="none"
            strokeLinecap="round"
            strokeWidth="1.8"
            className="stroke-muted"
          />
        </svg>
        <div
          ref={labelRef}
          className="relative w-20 min-w-0 motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-out"
        >
          {isLoading && <span className="sr-only">Spotify 狀態載入中</span>}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col gap-1.5 motion-safe:transition-[opacity,filter] motion-safe:duration-300 motion-safe:ease-out",
              !isLoading && "opacity-0 blur-xs",
            )}
          >
            <span className="bg-foreground/15 h-3.5 w-full max-w-20 rounded-xs" />
            <span className="bg-foreground/15 h-3 w-full max-w-12 rounded-xs" />
          </div>
          <div
            aria-hidden={isLoading || undefined}
            className={cn(
              "motion-safe:transition-[opacity,filter] motion-safe:duration-300 motion-safe:ease-out",
              isLoading && "opacity-0 blur-xs",
            )}
          >
            {track && <span className="sr-only">Spotify playing </span>}
            <p
              title={title}
              className="truncate text-sm leading-tight font-medium"
            >
              {title}
            </p>
            <p
              title={detail}
              className="text-muted-foreground truncate text-xs leading-tight"
            >
              {detail}
            </p>
          </div>
        </div>
        {hasProgress && <PlaybackProgress start={start} end={end} />}
      </a>
    </div>
  );
}
