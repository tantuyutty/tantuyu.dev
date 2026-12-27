"use client";

import type { SpotifyPresence } from "@/lib/lanyard";
import { useEffect, useState } from "react";
import { instrumentSerif, notoSerifTC } from "@/app/fonts";

export function SpotifyStatus() {
  const [playback, setPlayback] = useState<
    SpotifyPresence["spotify"] | "unavailable"
  >();

  useEffect(() => {
    const events = new EventSource("/api/spotify");
    events.onmessage = (event) => {
      const status: SpotifyPresence = JSON.parse(event.data);
      setPlayback(status.listening_to_spotify ? status.spotify : null);
    };
    events.onerror = () => setPlayback("unavailable");
    return () => events.close();
  }, []);

  const track = typeof playback === "object" ? playback : null;
  const title = track ? track.song || "播放中" : "Spotify";
  let detail = "讀取中…";
  if (track)
    detail = track.artist?.replace(/\s*;\s*/g, ", ") || (track.song ? "播放中" : "曲目資訊未提供");
  else if (playback === null) detail = "目前未播放";
  else if (playback === "unavailable") detail = "狀態暫不可用";

  return (
    <div
      role="status"
      className={`bg-muted inline-flex min-h-12 max-w-full min-w-0 items-center gap-1 rounded-full py-1 pr-3 pl-2 ${instrumentSerif.className} ${notoSerifTC.className}`}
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
      <div className="max-w-56 min-w-0">
        {track && <span className="sr-only">Spotify：</span>}
        <p title={title} className="truncate text-sm leading-tight font-medium">
          {title}
        </p>
        <p
          title={detail}
          className="text-foreground/75 truncate text-xs leading-tight"
        >
          {detail}
        </p>
      </div>
    </div>
  );
}
