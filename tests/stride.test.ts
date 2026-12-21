import { expect, test, vi } from "vitest";
import { Run } from "../src/game/run";
import { runner } from "../src/render/runner";
import { part } from "../src/render/view";

vi.mock("../src/render/view", () => ({ part: vi.fn() }));

test("one shoe stays on the deck through each grounded stride", () => {
  const g = new Run(12);
  for (const height of [0, 0.85]) {
    g.height = height;
    for (let frame = 0; frame < 48; frame++) {
      g.d = (frame * 2 * Math.PI) / (48 * 0.86);
      vi.mocked(part).mockClear();
      runner(g);
      const soles = vi
        .mocked(part)
        .mock.calls.filter(
          ([, , , w, h, d]) => w === 0.28 && h === 0.082 && d === 0.46,
        );
      expect(soles).toHaveLength(2);
      const contact = Math.min(...soles.map(([, y, , , h]) => y - h / 2));
      expect(contact - height).toBeCloseTo(0.019, 4);
    }
  }
});
