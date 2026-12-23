import { encode } from "../replay/race";
import { Run } from "../game/run";
import { locationName } from "./stations";
const url = (import.meta.env.VITE_SITE_URL || location.origin).replace(
  /\/$/,
  "",
);
export function download(file: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function canvasFile(c: HTMLCanvasElement) {
  return new Promise<File>((resolve, reject) =>
    c.toBlob((blob) =>
      blob
        ? resolve(new File([blob], "rush.png", { type: "image/png" }))
        : reject(),
    ),
  );
}
export function poster(g: Run, portrait = false) {
  const c = document.createElement("canvas"),
    w = (c.width = portrait ? 1080 : 1200),
    h = (c.height = portrait ? 1920 : 630),
    ctx = c.getContext("2d")!;
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, "#0a2540");
  gradient.addColorStop(1, "#078e86");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#ffb825";
  ctx.beginPath();
  ctx.arc(w * 0.83, h * 0.25, 110, 0, 7);
  ctx.fill();
  for (let j = 0; j < 6; j++) {
    ctx.fillStyle = j % 2 ? "#0f5155" : "#133954";
    ctx.beginPath();
    ctx.ellipse(j * 240, h * 0.89, 320, 140 + (j % 3) * 49, 0, 0, 7);
    ctx.fill();
  }
  ctx.translate(64, h * 0.4);
  ctx.fillStyle = "#fff4de";
  ctx.font = "italic 1000 76px system-ui";
  ctx.fillText("TRAIN SURF RUSH", 0, -94);
  ctx.font = "900 110px system-ui";
  ctx.fillStyle = "#ffd62f";
  ctx.fillText(
    g.score.toLocaleString() + (g.variant === "Coin Rush" ? " coins" : " pts"),
    0,
    40,
    w - 120,
  );
  ctx.font = "bold 43px system-ui";
  ctx.fillStyle = "#fff";
  ctx.fillText(
    locationName(g.d, undefined, g.origin) +
      " • " +
      Math.floor(g.metres) +
      " m",
    0,
    130,
  );
  ctx.font = "32px system-ui";
  ctx.fillText(url, 0, h * 0.6 - 56, w - 120);
  return canvasFile(c);
}
export async function share(g: Run, mode: string) {
  const text =
    "Train Surf Rush " +
    mode +
    " — " +
    g.score.toLocaleString() +
    (g.variant === "Coin Rush" ? " coins, reached " : " pts, reached ") +
    locationName(g.d, undefined, g.origin) +
    " 🚂 Beat me: " +
    url +
    "/#challenge=" +
    encode(g);
  const files = [await poster(g)];
  if (navigator.canShare?.({ files })) {
    try {
      await navigator.share({ files, text });
      return "";
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return "";
    }
  }
  await navigator.clipboard.writeText(text);
  return "Copied!";
}
let recorder: MediaRecorder | undefined,
  ctx: CanvasRenderingContext2D | null = null;
export let clip: Blob | undefined;
export function resetClip() {
  stopClip();
  recorder = undefined;
  clip = undefined;
}
export function recordClip(canvas: HTMLCanvasElement, ready: () => void) {
  resetClip();
  if (!window.MediaRecorder || !canvas.captureStream) return;
  let stream: MediaStream | undefined;
  try {
    const c = document.createElement("canvas");
    c.width = canvas.width;
    c.height = canvas.height;
    ctx = c.getContext("2d");
    if (!ctx) return;
    stream = c.captureStream(30);
    const r = (recorder = new MediaRecorder(stream)),
      chunks: Blob[] = [];
    r.ondataavailable = (e) => chunks.push(e.data);
    r.onstop = () => {
      stream?.getTracks().forEach((t) => t.stop());
      if (recorder === r && chunks.some((chunk) => chunk.size)) {
        clip = new Blob(chunks, { type: r.mimeType });
        ready();
      }
    };
    r.start();
  } catch {
    stream?.getTracks().forEach((t) => t.stop());
    recorder = undefined;
    ctx = null;
  }
}
export function capture(canvas: HTMLCanvasElement) {
  if (!ctx) return;
  ctx.drawImage(canvas, 0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = "#fff";
  ctx.font = "bold " + Math.round(ctx.canvas.width / 28) + "px system-ui";
  ctx.fillText("Train Surf Rush • " + url, 12, ctx.canvas.height - 24);
}
export function stopClip() {
  if (recorder?.state === "recording") recorder.stop();
  ctx = null;
}
