"use client";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { SpotifyPresence } from "@/lib/lanyard";
import { cn } from "@/lib/utils";
import Image from "next/image";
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

type Track = NonNullable<SpotifyPresence["spotify"]>;

type Playback = {
  track: Track;
  previousTrack?: Track;
  exiting: boolean;
};

function getTrackKey(track: Track) {
  return track.track_id || JSON.stringify([track.song, track.artist]);
}

function TrackLines({ track }: { track: Track }) {
  const detail = track.artist?.replace(/\s*;\s*/g, ", ") || "播放中";
  return (
    <>
      <span
        title={track.song ?? undefined}
        className="block truncate text-sm leading-tight font-medium"
      >
        {track.song}
      </span>
      <span
        title={detail}
        className="text-muted-foreground block truncate text-xs leading-tight"
      >
        {detail}
      </span>
    </>
  );
}

function afterAnimation(element: HTMLElement | null, finish: () => void) {
  const animation = element?.getAnimations()[0];
  if (!animation) {
    finish();
    return;
  }

  let active = true;
  const settle = () => {
    if (active) finish();
  };
  void animation.finished.then(settle, settle);
  return () => {
    active = false;
  };
}

export function SpotifyStatus({ className }: SpotifyStatusProps) {
  const [playback, setPlayback] = useState<Playback | null>(null);
  const [open, setOpen] = useState(false);
  const badgeRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const previousLabelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const updateTrack = (track: SpotifyPresence["spotify"]) => {
      if (!track?.song || !track.album_art_url) setOpen(false);
      setPlayback((current) => {
        if (track?.song) {
          const switched =
            current && getTrackKey(current.track) !== getTrackKey(track);
          return {
            track,
            previousTrack: switched ? current.track : current?.previousTrack,
            exiting: false,
          };
        }
        return current && !current.exiting
          ? { ...current, exiting: true }
          : current;
      });
    };
    const events = new EventSource("/api/spotify");
    events.onmessage = (event) => {
      const status: SpotifyPresence = JSON.parse(event.data);
      updateTrack(status.listening_to_spotify ? status.spotify : null);
    };
    events.onerror = () => updateTrack(null);
    return () => events.close();
  }, []);

  const track = playback?.track;
  const previousTrack = playback?.previousTrack;
  const exiting = playback?.exiting;
  const trackKey = track && getTrackKey(track);
  const title = track?.song;
  const artist = track?.artist;

  useLayoutEffect(() => {
    if (!exiting) return;
    return afterAnimation(badgeRef.current, () => {
      setPlayback((current) =>
        current?.exiting && current.track === track ? null : current,
      );
    });
  }, [exiting, track]);

  useLayoutEffect(() => {
    if (!previousTrack) return;
    return afterAnimation(previousLabelRef.current, () => {
      setPlayback((current) =>
        current?.previousTrack === previousTrack
          ? { ...current, previousTrack: undefined }
          : current,
      );
    });
  }, [previousTrack]);

  useLayoutEffect(() => {
    const label = labelRef.current;
    const badge = badgeRef.current;
    const slot = badge?.parentElement;
    if (!label || !badge || !slot) return;

    const range = document.createRange();
    const lines = label.querySelectorAll(":scope > :first-child > span");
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
  }, [trackKey, title, artist]);

  if (!track || !title) return null;

  const start = track.timestamps?.start;
  const end = track.timestamps?.end;
  const hasProgress =
    typeof start === "number" &&
    typeof end === "number" &&
    end > start &&
    Number.isFinite(end - start);
  const cover = track.album_art_url;
  const trackId = track.track_id;
  const trackHref =
    trackId && /^[a-z\d]+$/i.test(trackId)
      ? `https://open.spotify.com/track/${trackId}`
      : undefined;
  const Cover = trackHref ? "a" : "div";

  return (
    <div
      role="status"
      inert={exiting}
      className={cn("flex w-52 max-w-full min-w-0", className)}
    >
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          ref={badgeRef}
          disabled={!cover}
          className={cn(
            "bg-muted relative inline-flex min-h-12 w-fit min-w-0 items-center gap-1 overflow-hidden rounded-full py-1 pr-3.5 pl-2 text-left",
            cover &&
              "outline-0 cursor-pointer hover:bg-accent focus-visible:outline-3 focus-visible:outline-offset-0 transition-[background-color,outline-width]",
            exiting &&
              "motion-safe:animate-out motion-safe:fade-out motion-safe:slide-out-to-bottom-1 motion-safe:fill-mode-forwards motion-safe:animation-duration-[200ms]",
          )}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="size-8 shrink-0"
            aria-hidden="true"
            viewBox="0 0 24 24"
          >
            <path
              fill="currentColor"
              d="M12.01 2.019c-5.495 0-9.991 4.496-9.991 9.991S6.515 22 12.01 22S22 17.504 22 12.01c0-5.495-4.446-9.991-9.99-9.991m4.595 14.436c-.199.299-.549.4-.85.201c-2.349-1.45-5.296-1.75-8.793-.951c-.348.102-.648-.148-.748-.449c-.101-.35.149-.648.45-.749c3.795-.85 7.093-.499 9.69 1.1c.35.149.4.548.251.848m1.2-2.747c-.251.349-.7.499-1.051.249c-2.697-1.646-6.792-2.148-9.939-1.148c-.398.101-.85-.1-.949-.498c-.101-.402.1-.852.499-.952c3.646-1.098 8.143-.548 11.239 1.351c.3.149.45.648.201.998m.099-2.799c-3.197-1.897-8.542-2.097-11.59-1.146a.94.94 0 0 1-1.148-.6a.937.937 0 0 1 .599-1.151c3.547-1.049 9.392-.85 13.089 1.351c.449.249.599.849.349 1.298c-.25.35-.849.498-1.299.248"
            />
          </svg>
          <span className="sr-only">Spotify playing </span>
          <span
            ref={labelRef}
            className="relative block w-20 min-w-0 motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-out"
          >
            <span
              key={trackKey}
              className={cn(
                "block",
                previousTrack &&
                  "motion-safe:animate-in motion-safe:fade-in motion-safe:blur-in-xs motion-safe:fill-mode-backwards motion-safe:animation-duration-[200ms]",
              )}
            >
              <TrackLines track={track} />
            </span>
            {previousTrack && (
              <span
                key={getTrackKey(previousTrack)}
                ref={previousLabelRef}
                aria-hidden="true"
                className="motion-safe:animate-out motion-safe:fade-out motion-safe:blur-out-xs motion-safe:fill-mode-forwards motion-safe:animation-duration-[200ms] pointer-events-none absolute inset-x-0 top-0 motion-reduce:hidden"
              >
                <TrackLines track={previousTrack} />
              </span>
            )}
          </span>
          {hasProgress && <PlaybackProgress start={start} end={end} />}
        </PopoverTrigger>
        {cover && (
          <PopoverContent
            align="center"
            aria-label="Spotify 專輯封面"
            className="w-fit rounded-[24px] motion-safe:animate-in  motion-safe:blur-in-xs"
            side="top"
            sideOffset={9}
          >
            <Cover
              {...(trackHref && {
                href: trackHref,
                target: "_blank",
                rel: "noopener noreferrer",
                "aria-label": "前往 Spotify 收聽",
              })}
              className={cn(
                "relative block overflow-hidden rounded-[14px]",
                trackHref &&
                  "group/cover focus-visible:outline-3 focus-visible:outline-offset-0",
              )}
            >
              <Image
                src={cover}
                alt={`${track.album || title}的專輯封面`}
                width={160}
                height={160}
                unoptimized
                className="aspect-square object-cover group-[:is(:hover,:focus-visible)]/cover:blur-[2px] motion-safe:transition-[filter]"
              />
              {trackHref && (
                <span className="pointer-events-none absolute inset-0 grid place-items-center bg-black/60 text-sm font-medium text-white opacity-0 group-[:is(:hover,:focus-visible)]/cover:opacity-100 motion-safe:transition-opacity">
                  前往 Spotify 收聽
                </span>
              )}
            </Cover>
          </PopoverContent>
        )}
      </Popover>
    </div>
  );
}
