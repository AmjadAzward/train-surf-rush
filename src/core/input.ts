import { prefs } from "../ui/menu";
export function input(send: (a: string) => void) {
  const map: Record<string, string> = {
    ArrowLeft: "l",
    ArrowRight: "r",
    ArrowDown: "d",
    ArrowUp: "u",
    a: "l",
    d: "r",
    w: "u",
    s: "d",
    " ": "u",
    p: "p",
    Escape: "p",
  };
  onkeydown = (e) => {
    if (
      !e.repeat &&
      map[e.key] &&
      !(
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        (e.target instanceof HTMLButtonElement && e.key === " ")
      )
    ) {
      e.preventDefault();
      send(map[e.key]);
    }
  };
  let x = 0,
    y = 0,
    id = -1;
  onpointerdown = (e) => {
    if (
      e.isPrimary &&
      e.button === 0 &&
      e.target instanceof HTMLCanvasElement
    ) {
      x = e.clientX;
      y = e.clientY;
      id = e.pointerId;
    }
  };
  onpointermove = onpointerup = (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x,
      dy = e.clientY - y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= Number(prefs.sensitivity))
      send(
        Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : dy > 0 ? "d" : "u",
      );
    else if (e.type === "pointerup") send("u");
    else return;
    id = -1;
  };
  const reset = () => {
    id = -1;
    previous = 0;
  };
  onpointercancel = reset;
  addEventListener("blur", reset);
  addEventListener("orientationchange", reset);
}
let previous = 0;
const actions = [
  "u",
  "d",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "p",
  "",
  "",
  "u",
  "d",
  "l",
  "r",
];
export function pad(send: (s: string) => void) {
  const p = navigator.getGamepads?.()[0];
  if (!p) {
    previous = 0;
    return;
  }
  let state = 0;
  for (let i = 0; i < actions.length; i++)
    if (p.buttons[i]?.pressed && actions[i]) {
      state |= 1 << i;
      if (!(previous & (1 << i))) send(actions[i]);
    }
  previous = state;
}
