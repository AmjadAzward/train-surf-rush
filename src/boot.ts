const ui = document.querySelector("main")!;
const loader = ui.querySelector<HTMLElement>(".loader")!;
const place = Math.floor(Date.now() / 86400000) % 6;
loader.style.setProperty("--scene", `url('/line-${place}.webp')`);
loader.querySelector("span")!.textContent =
  ["Galle", "Rambukkana", "Kandy", "Hatton", "Ella", "Badulla"][place] +
  " · Sri Lanka";
void import("./main").catch(() => {
  ui.textContent =
    "Train Surf Rush needs WebGL 2. Check your connection, enable hardware acceleration and reload.";
});
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  void navigator.serviceWorker
    .register("/sw.js")
    .then((reg) => {
      function offer() {
        if (!reg.waiting || !navigator.serviceWorker.controller) return;
        const button = document.createElement("button");
        button.textContent = "New version available · Reload";
        button.style.cssText = "position:fixed;bottom:12px;z-index:8";
        button.onclick = () => {
          navigator.serviceWorker.oncontrollerchange = () => location.reload();
          reg.waiting?.postMessage("activate");
        };
        document.body.append(button);
      }
      offer();
      reg.onupdatefound = () =>
        reg.installing?.addEventListener("statechange", offer);
    })
    .catch(() => {});
}
const id = import.meta.env.VITE_ANALYTICS_ID;
if (id && navigator.doNotTrack !== "1") {
  const script = document.createElement("script");
  script.dataset.domain = id;
  script.src = "https://plausible.io/js/script.js";
  document.head.append(script);
}
