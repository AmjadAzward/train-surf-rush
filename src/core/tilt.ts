// Project gravity onto the screen's horizontal axis, including landscape.
export class TiltSteering {
  constructor(private gain = 1) {}
  private angle = NaN;
  private center = 0;
  private previous = 0;
  sample(beta: number, gamma: number, angle: number) {
    const rad = Math.PI / 180;
    const horizontal =
      Math.cos(angle * rad) * Math.sin(gamma * rad) * Math.cos(beta * rad) +
      Math.sin(angle * rad) * Math.sin(beta * rad);
    if (angle !== this.angle) {
      this.angle = angle;
      this.center = horizontal;
      this.previous = 0;
      return 0;
    }
    // Ignore hand tremor and reach the outer rail at about 17 degrees.
    const offset = horizontal - this.center;
    const target =
      Math.sign(offset) *
      Math.min(1, Math.max(0, ((Math.abs(offset) - 0.035) * this.gain) / 0.26));
    if (
      target === this.previous ||
      (Math.abs(target - this.previous) < 0.045 &&
        target !== 0 &&
        Math.abs(target) !== 1)
    )
      return;
    this.previous = target;
    return target;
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
  move: ((direction: number) => void) | null,
  unavailable: () => void,
  gain = 1,
) {
  stopTilt();
  const steering = new TiltSteering(gain);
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
    if (direction !== undefined) move(direction);
  }
  window.addEventListener("deviceorientation", read);
  stop = () => {
    clearTimeout(timer);
    window.removeEventListener("deviceorientation", read);
  };
}
