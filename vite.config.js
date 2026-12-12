import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const MIME_TYPES = {
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".m4a": "audio/mp4",
  ".flac": "audio/flac",
  ".opus": "audio/opus",
  ".aac": "audio/aac",
  ".webm": "audio/webm"
};

const AUDIO_EXTENSIONS = new Set(Object.keys(MIME_TYPES));

function cleanLabel(text) {
  return text
    .replace(/\((official\s*(music\s*)?(video|visualizer|audio|lyric\s*video))\)/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseTrackFromFilename(filename) {
  const ext = path.extname(filename);
  const rawBase = path.basename(filename, ext).trim();
  const base = cleanLabel(rawBase);

  const dashParts = base.split(/\s+-\s+/);
  if (dashParts.length >= 2) {
    return {
      artist: dashParts[0].trim(),
      title: dashParts.slice(1).join(" - ").trim()
    };
  }

  if (rawBase !== base && rawBase.includes(")")) {
    const tagMatch = rawBase.match(/^(.+?)\s*\([^)]*official[^)]*\)\s*(.+)$/i);
    if (tagMatch) {
      return {
        title: tagMatch[1].trim(),
        artist: tagMatch[2].trim()
      };
    }
  }

  return {
    artist: "Local Audio",
    title: base.replace(/[_]+/g, " ")
  };
}

function listMusicFiles(musicDir) {
  if (!fs.existsSync(musicDir)) return [];
  return fs
    .readdirSync(musicDir)
    .filter((name) => AUDIO_EXTENSIONS.has(path.extname(name).toLowerCase()))
    .sort((a, b) => a.localeCompare(b));
}

function musicLibraryPlugin() {
  const virtualId = "virtual:music-library";
  const resolvedId = "\0" + virtualId;
  const musicDir = path.resolve(process.cwd(), "music");

  return {
    name: "ryoku-music-library",
    resolveId(id) {
      if (id === virtualId) return resolvedId;
      return undefined;
    },
    load(id) {
      if (id !== resolvedId) return undefined;
      let tracks = [];
      try {
        tracks = listMusicFiles(musicDir).map((file, idx) => {
          const parsed = parseTrackFromFilename(file);
          return {
            id: `local-${idx}-${file}`,
            title: parsed.title,
            artist: parsed.artist,
            src: `/music/${encodeURIComponent(file)}`
          };
        });
      } catch {
        tracks = [];
      }
      return `export default ${JSON.stringify(tracks)};`;
    },
    configureServer(server) {
      server.watcher.add(musicDir);
      const reloadOnAudioChange = (filePath) => {
        if (filePath.startsWith(musicDir)) {
          const mod = server.moduleGraph.getModuleById(resolvedId);
          if (mod) server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: "full-reload" });
        }
      };
      server.watcher.on("add", reloadOnAudioChange);
      server.watcher.on("unlink", reloadOnAudioChange);

      // Serve /music/<file> with HTTP Range support for audio seeking in dev
      server.middlewares.use("/music", (req, res, next) => {
        const cleanReq = (req.url || "").split("?")[0];
        const decoded = decodeURIComponent(cleanReq.replace(/^\/+/, ""));
        if (!decoded || decoded.includes("..")) return next();
        const filePath = path.join(musicDir, decoded);
        if (!filePath.startsWith(musicDir) || !fs.existsSync(filePath)) {
          return next();
        }
        const stat = fs.statSync(filePath);
        if (!stat.isFile()) return next();

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || "application/octet-stream";
        const range = req.headers.range;

        if (range) {
          const [startStr, endStr] = range.replace(/bytes=/, "").split("-");
          const start = parseInt(startStr, 10);
          const end = endStr ? parseInt(endStr, 10) : stat.size - 1;
          if (Number.isNaN(start) || start >= stat.size || end >= stat.size) {
            res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
            return res.end();
          }
          res.writeHead(206, {
            "Content-Range": `bytes ${start}-${end}/${stat.size}`,
            "Accept-Ranges": "bytes",
            "Content-Length": end - start + 1,
            "Content-Type": contentType
          });
          return fs.createReadStream(filePath, { start, end }).pipe(res);
        }

        res.writeHead(200, {
          "Content-Length": stat.size,
          "Content-Type": contentType,
          "Accept-Ranges": "bytes"
        });
        return fs.createReadStream(filePath).pipe(res);
      });
    },
    writeBundle(options) {
      const files = listMusicFiles(musicDir);
      if (!files.length) return;
      const outDir = path.resolve(options.dir || "dist", "music");
      fs.mkdirSync(outDir, { recursive: true });
      for (const file of files) {
        fs.copyFileSync(path.join(musicDir, file), path.join(outDir, file));
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), musicLibraryPlugin()]
});
