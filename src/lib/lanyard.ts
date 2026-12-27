export type SpotifyPresence = {
  listening_to_spotify: boolean;
  spotify: {
    song: string | null;
    artist: string | null;
    album: string | null;
    album_art_url: string | null;
    track_id: string | null;
    timestamps: { start?: number; end?: number } | null;
  } | null;
};

type LanyardMessage = {
  op: number;
  t?: string;
  d?: Partial<SpotifyPresence> & { heartbeat_interval?: number };
};

// String chunks contain Spotify JSON; null is a heartbeat for streaming clients.
export function streamSpotify(userId: string, signal: AbortSignal) {
  let dispose: (() => void) | undefined;

  return new ReadableStream<string | null>({
    start(controller) {
      if (signal.aborted) {
        controller.close();
        return;
      }

      const socket = new WebSocket("wss://api.lanyard.rest/socket");
      const listeners = new AbortController();
      const options = { signal: listeners.signal };
      const initTimeout = setTimeout(finish, 5_000);
      let heartbeat: ReturnType<typeof setInterval> | undefined;
      let lastPresence: string | undefined;

      function stop() {
        listeners.abort();
        clearTimeout(initTimeout);
        clearInterval(heartbeat);
        socket.close();
      }

      function finish() {
        stop();
        controller.close();
      }

      dispose = stop;
      signal.addEventListener("abort", finish, options);
      socket.addEventListener("error", finish, options);
      socket.addEventListener("close", finish, options);
      socket.addEventListener(
        "message",
        (event) => {
          if (typeof event.data !== "string") return;

          let message: LanyardMessage | null;
          try {
            message = JSON.parse(event.data);
          } catch {
            finish();
            return;
          }

          const data = message?.d;
          if (message?.op === 1) {
            if (heartbeat !== undefined) return;
            const interval = data?.heartbeat_interval;
            if (typeof interval !== "number" || !Number.isInteger(interval) || interval <= 0) {
              finish();
              return;
            }

            socket.send(JSON.stringify({ op: 2, d: { subscribe_to_id: userId } }));
            heartbeat = setInterval(() => {
              if (socket.readyState !== WebSocket.OPEN) return;
              socket.send('{"op":3}');
              if (lastPresence !== undefined) controller.enqueue(null);
            }, interval);
            return;
          }

          if (
            message?.op !== 0 ||
            (message.t !== "INIT_STATE" && message.t !== "PRESENCE_UPDATE")
          ) {
            return;
          }

          if (
            typeof data?.listening_to_spotify !== "boolean" ||
            (data.listening_to_spotify &&
              (!data.spotify || typeof data.spotify !== "object" || Array.isArray(data.spotify)))
          ) {
            finish();
            return;
          }

          const presence = JSON.stringify({
            listening_to_spotify: data.listening_to_spotify,
            spotify: data.listening_to_spotify ? data.spotify : null,
          });
          if (presence === lastPresence) return;
          if (lastPresence === undefined) clearTimeout(initTimeout);
          lastPresence = presence;
          controller.enqueue(presence);
        },
        options,
      );
    },
    cancel() {
      dispose?.();
    },
  });
}
