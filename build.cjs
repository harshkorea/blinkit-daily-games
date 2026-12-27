const fs = require("node:fs"),
  path = require("node:path");
const out = "dist/" + require("./link.json").path;
fs.mkdirSync(out + "/hydration", { recursive: true });
fs.mkdirSync(out + "/vision", { recursive: true });
for (const f of [
  "index.html",
  "app.js",
  "assets.js",
  "style.css",
  "balloons.js",
  "pencil.mp3",
])
  fs.copyFileSync(f, out + "/" + f);
for (const f of ["index.html", "style.css", "script.js"])
  fs.copyFileSync("hydration-" + f, out + "/hydration/" + f);
const mp = "node_modules/@mediapipe/tasks-vision/";
for (const f of ["LICENSE", "NOTICE", "vision_bundle.mjs"])
  fs.copyFileSync(mp + f, out + "/vision/" + f);
for (const f of fs.readdirSync(mp + "wasm"))
  if (f.startsWith("vision_"))
    fs.copyFileSync(mp + "wasm/" + f, out + "/vision/" + f);
fs.copyFileSync("hand.task", out + "/vision/hand.task");
fs.writeFileSync("dist/robots.txt", "User-agent: *\nDisallow: /\n");
fs.writeFileSync(
  "dist/404.html",
  "<!doctype html><title>Not found</title><p>Page not found.</p>",
);
console.log("Ready", out);

