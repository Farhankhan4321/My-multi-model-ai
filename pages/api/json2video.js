// JSON2Video API — submits a "movie" JSON template and starts rendering.
// Docs: https://json2video.com/docs/api/

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { movie } = req.body;

  if (!process.env.JSON2VIDEO_API_KEY) {
    return res.status(500).json({ error: "JSON2VIDEO_API_KEY not set in environment variables" });
  }

  if (!movie) {
    return res.status(400).json({ error: "Missing 'movie' JSON template in request body" });
  }

  try {
    const response = await fetch("https://api.json2video.com/v2/movies", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.JSON2VIDEO_API_KEY,
      },
      body: JSON.stringify(movie),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.message || "JSON2Video API error" });
    }

    // Response usually includes a project id we poll for status
    res.status(200).json({ project: data.project, success: data.success, raw: data });
  } catch (error) {
    res.status(500).json({ error: "Something went wrong contacting JSON2Video" });
  }
}
