// Project gravity onto the screen's horizontal axis, including landscape.
export class TiltSteering {
  private angle = NaN;
  private center = 0;
  private held = 0;
  sample(beta: number, gamma: number, angle: number) {
    const rad = Math.PI / 180;
    const horizontal =
      Math.cos(angle * rad) * Math.sin(gamma * rad) * Math.cos(beta * rad) +
      Math.sin(angle * rad) * Math.sin(beta * rad);
    if (angle !== this.angle) {
      this.angle = angle;
      this.center = horizontal;
      this.held = 0;
      return;
    }
    const offset = horizontal - this.center;
    if (Math.abs(offset) < 0.07) this.held = 0;
    if (Math.abs(offset) < 0.17 || Math.sign(offset) === this.held) return;
    this.held = Math.sign(offset);
    return offset > 0 ? "r" : "l";
  }
}

let stop = () => {};
export function stopTilt() {
  stop();
}
export async function requestTilt() {
  if (!window.isSecureContext || !window.DeviceOrientationEvent) return false;
  const sensor = DeviceOrientationEvent as typeof DeviceOrientationEvent & {
    requestPermission?: () => Promise<string>;
  };
  try {
    return (
      !sensor.requestPermission ||
      (await sensor.requestPermission()) === "granted"
    );
  } catch {
    return false;
  }
}
export function listenTilt(
  move: ((direction: "l" | "r") => void) | null,
  unavailable: () => void,
) {
  stopTilt();
  const steering = new TiltSteering();
  const timer = window.setTimeout(() => {
    stopTilt();
    unavailable();
  }, 3000);
  function read({ beta, gamma }: DeviceOrientationEvent) {
    if (beta === null || gamma === null || !Number.isFinite(beta + gamma))
      return;
    clearTimeout(timer);
    if (!move) return stopTilt();
    const direction = steering.sample(
      beta,
      gamma,
      screen.orientation?.angle ?? window.orientation ?? 0,
    );
    if (direction) move(direction);
  }
  window.addEventListener("deviceorientation", read);
  stop = () => {
    clearTimeout(timer);
    window.removeEventListener("deviceorientation", read);
  };
}
