// Fetches available voices from your ElevenLabs account

export default async function handler(req, res) {
  if (!process.env.ELEVENLABS_API_KEY) {
    return res.status(500).json({ error: "ELEVENLABS_API_KEY not set in environment variables" });
  }

  try {
    const response = await fetch("https://api.elevenlabs.io/v1/voices", {
      headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY },
    });
    const data = await response.json();

    const voices = (data.voices || []).map((v) => ({
      id: v.voice_id,
      name: v.name,
    }));

    res.status(200).json({ voices });
  } catch (error) {
    res.status(500).json({ error: "Could not fetch voice list from ElevenLabs" });
  }
}
