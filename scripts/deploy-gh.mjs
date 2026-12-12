import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PAGES_REPO = "https://github.com/deadlykk2010/deadlykk2010.github.io.git";
const CUSTOM_DOMAIN = "deadgt2212.runs-on.dev";
const AUDIO_EXTENSIONS = new Set([".mp3", ".wav", ".ogg", ".m4a", ".flac", ".opus", ".aac", ".webm"]);

const args = process.argv.slice(2);
const includeMusic = args.includes("--with-music");
const stageIndex = args.indexOf("--stage-only");
const customStageDir = stageIndex >= 0 ? args[stageIndex + 1] : null;
const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");
const stagingDir = customStageDir
  ? path.resolve(rootDir, customStageDir)
  : fs.mkdtempSync(path.join(os.tmpdir(), "kartik-os-pages-"));

/**
 * Copy the Vite build output into a staging folder for GitHub Pages.
 */
function stageBuildOutput() {
  if (customStageDir) {
    fs.rmSync(stagingDir, { recursive: true, force: true });
    fs.mkdirSync(stagingDir, { recursive: true });
  }

  fs.cpSync(distDir, stagingDir, {
    recursive: true,
    filter: (sourcePath) => {
      if (includeMusic) {
        return true;
      }
      const relative = path.relative(distDir, sourcePath);
      if (!relative) {
        return true;
      }
      const isMusicAsset =
        relative.startsWith(`music${path.sep}`) &&
        AUDIO_EXTENSIONS.has(path.extname(relative).toLowerCase());
      return !isMusicAsset;
    }
  });

  // Prevent GitHub Pages Jekyll processing on built assets and bind custom domain.
  fs.writeFileSync(path.join(stagingDir, ".nojekyll"), "");
  fs.writeFileSync(path.join(stagingDir, "CNAME"), `${CUSTOM_DOMAIN}\n`);
}

/**
 * Read git author metadata from the source repository with safe defaults.
 */
function readGitIdentity() {
  const readConfig = (key, fallback) => {
    try {
      const value = execFileSync("git", ["config", "--get", key], { cwd: rootDir, encoding: "utf8" }).trim();
      return value || fallback;
    } catch {
      return fallback;
    }
  };
  return {
    name: readConfig("user.name", "deadlykk2010"),
    email: readConfig("user.email", "deadlykk2010@users.noreply.github.com")
  };
}

try {
  execFileSync("npm", ["run", "build"], { cwd: rootDir, stdio: "inherit" });
  stageBuildOutput();

  const identity = readGitIdentity();
  const runGit = (gitArgs) => execFileSync("git", gitArgs, { cwd: stagingDir, stdio: "inherit" });

  runGit(["init", "-b", "main"]);
  runGit(["config", "user.name", identity.name]);
  runGit(["config", "user.email", identity.email]);
  runGit(["add", "-A"]);
  runGit(["commit", "-m", "Deploy Kartik-os to GitHub Pages"]);

  if (!customStageDir) {
    runGit(["push", "--force", PAGES_REPO, "main"]);
  }
} finally {
  if (!customStageDir) {
    fs.rmSync(stagingDir, { recursive: true, force: true });
  }
}
