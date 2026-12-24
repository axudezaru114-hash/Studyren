// StudyREN stream resolver — Node 18+
// চালাতে: npm install && node server.js
const express = require("express");
const { execFile } = require("child_process");
const { Readable } = require("stream");

const app = express();
app.set("trust proxy", true);
const PORT = process.env.PORT || 8787;
const CACHE_MS = 3 * 60 * 60 * 1000;
const cache = new Map();

app.use((req, res, next) => {
  res.set("Access-Control-Allow-Origin", "*");
  next();
});

function ytdlpJson(id) {
  return new Promise((resolve, reject) => {
    execFile("yt-dlp", ["-j", "--no-playlist", "--no-warnings",
      `https://www.youtube.com/watch?v=${id}`],
      { maxBuffer: 64 * 1024 * 1024, timeout: 30000 },
      (err, stdout) => (err ? reject(err) : resolve(JSON.parse(stdout))));
  });
}

function pick(info) {
  const fmts = (info.formats || []).filter(f => f && f.url && /^https/.test(f.url));
  const withVideo = fmts.filter(f => f.vcodec && f.vcodec !== "none");
  if (!withVideo.length) return null;
  withVideo.sort((a, b) => (b.height || 0) - (a.height || 0));
  const best = withVideo[0];
  if (best.acodec && best.acodec !== "none") return { video: best.url, audio: "" };
  const audio = fmts
    .filter(f => f.acodec && f.acodec !== "none" && (!f.vcodec || f.vcodec === "none"))
    .sort((a, b) => (b.abr || 0) - (a.abr || 0))[0];
  return audio ? { video: best.url, audio: audio.url } : { video: best.url, audio: "" };
}

app.get("/health", (req, res) => res.json({ ok: true }));

app.get("/stream/:id", async (req, res) => {
  const id = String(req.params.id || "").replace(/[^A-Za-z0-9_-]/g, "");
  if (!id) return res.status(400).json({ error: "bad id" });

  const hit = cache.get(id);
  if (hit && Date.now() - hit.at < CACHE_MS) return res.json(hit.data);

  try {
    const info = await ytdlpJson(id);
    const raw = pick(info);
    if (!raw) return res.status(404).json({ error: "no stream" });

    const origin = `${req.protocol}://${req.get("host")}`;
    const wrap = u => (u ? `${origin}/media?u=${encodeURIComponent(u)}` : "");
    const data = { title: info.title || "", video: wrap(raw.video), audio: wrap(raw.audio) };

    cache.set(id, { at: Date.now(), data });
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: "resolve failed" });
  }
});

// googlevideo URL সার্ভারের IP-তে লক থাকে, তাই প্রোক্সি করা হয় (Range সাপোর্ট সহ)
app.get("/media", async (req, res) => {
  const u = String(req.query.u || "");
  if (!/^https:\/\/[\w.-]+\.googlevideo\.com\//.test(u)) return res.status(400).end();
  try {
    const headers = {};
    if (req.headers.range) headers.Range = req.headers.range;
    const r = await fetch(u, { headers });
    res.status(r.status);
    for (const k of ["content-type", "content-length", "content-range", "accept-ranges"]) {
      const v = r.headers.get(k);
      if (v) res.set(k, v);
    }
    res.set("Cache-Control", "public, max-age=3600");
    if (!r.body) return res.end();
    Readable.fromWeb(r.body).pipe(res);
  } catch (e) {
    res.status(502).end();
  }
});

app.listen(PORT, () => console.log("stream server on " + PORT));