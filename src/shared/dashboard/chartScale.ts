import { isValidCount } from "./logic";

/**
 * Y-axis maths for the line chart. Plain TypeScript, so a custom
 * React Native chart could reuse it too.
 */

export interface YAxisScale {
  max: number; // top of the axis
  ticks: number[]; // e.g. [0, 5, 10, 15, 20, 25, 30]
}

/**
 * Picks "nice" round tick values (1, 2, 5, 10, 20, 50…) for a given largest value.
 * Example: largest value 25 → ticks 0, 5, …, 30.
 * The top tick is always above the largest value, so the highest point
 * never sits on the top edge of the chart.
 */
export function getYAxisScale(largestValue: number, targetTickCount = 5): YAxisScale {
  // Edge case: no data, or all zeros. log10(0) is -Infinity, so handle it first.
  if (!Number.isFinite(largestValue) || largestValue <= 0) {
    return { max: 5, ticks: [0, 1, 2, 3, 4, 5] };
  }

  const roughStep = largestValue / targetTickCount;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const normalized = roughStep / magnitude;

  const niceMultiplier = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  // Work order counts are whole numbers, so a step below 1 makes no sense.
  const step = Math.max(1, niceMultiplier * magnitude);

  let max = Math.ceil(largestValue / step) * step;
  if (max === largestValue) max += step;

  const ticks: number[] = [];
  for (let value = 0; value <= max; value += step) {
    ticks.push(value);
  }

  return { max, ticks };
}

/**
 * Builds an SVG path ("M x y L x y …") for one line of the chart.
 * Shared by the web chart and the React Native chart.
 *
 * Edge case: a missing value (null / undefined / NaN) leaves a GAP in the line.
 * Without this, null would be drawn as 0 (a fake drop to zero) and undefined
 * would produce "NaN" in the path and break the whole line. A gap shows
 * "no data" honestly, without changing any value.
 */
export function buildLinePath(
  values: Array<number | null | undefined>,
  xFor: (index: number) => number,
  yFor: (value: number) => number,
): string {
  const commands: string[] = [];
  let penIsDown = false; // false = the next valid point starts a new segment

  values.forEach((value, index) => {
    if (!isValidCount(value)) {
      penIsDown = false;
      return;
    }
    commands.push(`${penIsDown ? "L" : "M"} ${xFor(index)} ${yFor(value)}`);
    penIsDown = true;
  });

  return commands.join(" ");
}

/** The largest valid value across all series (0 if there is none). */
export function largestValidValue(values: Array<number | null | undefined>): number {
  return Math.max(0, ...values.filter(isValidCount));
}
