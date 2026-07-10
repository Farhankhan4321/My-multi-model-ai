// Checks the render status of a JSON2Video project (poll this until "done")

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { project } = req.query;

  if (!process.env.JSON2VIDEO_API_KEY) {
    return res.status(500).json({ error: "JSON2VIDEO_API_KEY not set in environment variables" });
  }

  if (!project) {
    return res.status(400).json({ error: "Missing 'project' query parameter" });
  }

  try {
    const response = await fetch(
      `https://api.json2video.com/v2/movies?project=${encodeURIComponent(project)}`,
      {
        method: "GET",
        headers: {
          "x-api-key": process.env.JSON2VIDEO_API_KEY,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.message || "JSON2Video API error" });
    }

    // data.movie.status will be one of: pending, running, done, error
    res.status(200).json(data.movie || data);
  } catch (error) {
    res.status(500).json({ error: "Something went wrong checking JSON2Video status" });
  }
}
