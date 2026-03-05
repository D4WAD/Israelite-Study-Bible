import msgpack from "msgpack-lite";

const FISH_AUDIO_API_URL = "https://api.fish.audio/v1/tts";
const REAL_BLACK_MAN_VOICE_ID = "245d0399e807472ba1ffc514a6466dd9";

export async function fishAudioTTS(
  text: string,
  speed: number = 1.0
): Promise<Buffer> {
  const apiKey = process.env.FISH_AUDIO_API_KEY;
  if (!apiKey) {
    throw new Error("FISH_AUDIO_API_KEY is not configured");
  }

  const body = msgpack.encode({
    text,
    reference_id: REAL_BLACK_MAN_VOICE_ID,
    format: "mp3",
    mp3_bitrate: 128,
    speed,
  });

  const response = await fetch(FISH_AUDIO_API_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/msgpack",
    },
    body,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    throw new Error(`Fish Audio API error ${response.status}: ${errorText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}
