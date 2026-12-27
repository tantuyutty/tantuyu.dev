import { streamSpotify } from "@/lib/lanyard";

const headers = { "Cache-Control": "no-store, no-transform", Vary: "Accept" };
const encoder = new TextEncoder();

export async function GET(request: Request) {
  const userId = process.env.LANYARD_DISCORD_USER_ID?.trim();
  if (!userId || !/^\d{17,20}$/.test(userId)) {
    return Response.json({ error: "Spotify status is not configured" }, { status: 503, headers });
  }

  const presence = streamSpotify(userId, request.signal);
  if (request.headers.get("accept") === "text/event-stream") {
    const events = presence.pipeThrough(
      new TransformStream<string | null, Uint8Array>({
        start(controller) {
          controller.enqueue(encoder.encode("retry: 5000\n\n"));
        },
        transform(value, controller) {
          controller.enqueue(
            encoder.encode(value === null ? ": heartbeat\n\n" : `data: ${value}\n\n`),
          );
        },
      }),
    );

    return new Response(events, {
      headers: { ...headers, "Content-Type": "text/event-stream" },
    });
  }

  const reader = presence.getReader();
  const { value } = await reader.read();
  await reader.cancel();

  if (value == null) {
    return Response.json(
      { error: "Could not fetch Spotify status from Lanyard" },
      { status: 502, headers },
    );
  }

  return new Response(value, { headers: { ...headers, "Content-Type": "application/json" } });
}
