
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const username = String(req.body?.username || "").trim();

  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
    return res.status(400).json({ error: "Username tidak valid." });
  }

  try {
    const response = await fetch(
      "https://users.roblox.com/v1/usernames/users",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usernames: [username],
          excludeBannedUsers: false
        })
      }
    );

    if (!response.ok) {
      return res.status(502).json({ error: "Roblox API bermasalah." });
    }

    const result = await response.json();
    const user = result.data?.find(
      u => u.requestedUsername?.toLowerCase() === username.toLowerCase()
    );

    return res.status(200).json({ user: user || null });

  } catch (error) {
    return res.status(502).json({ error: "Gagal menghubungi Roblox." });
  }
};
