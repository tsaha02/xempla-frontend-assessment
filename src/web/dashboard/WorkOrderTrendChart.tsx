import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { buildLinePath, getYAxisScale, largestValidValue } from "../../shared/dashboard/chartScale";
import {
  formatCount,
  formatShortDate,
  isValidCount,
  sortByDateAscending,
} from "../../shared/dashboard/logic";
import type { DailyWorkOrderCount } from "../../shared/dashboard/types";
import { useElementWidth } from "./useElementWidth";

/**
 * Date-wise line chart drawn with plain SVG (no chart library, since the doc
 * only names React, TypeScript and React Native).
 *
 * How it works:
 *  1. Measure the available width (useElementWidth).
 *  2. Turn each data point into x/y pixel positions (xFor / yFor).
 *  3. Draw grid lines, axes, the two lines and their points.
 *  4. Track which date is "active" (mouse, touch or keyboard) and show a tooltip.
 */

type SeriesKey = "created_work_orders" | "completed_work_orders";

interface Series {
  key: SeriesKey;
  label: string;
  color: string;
  dashed: boolean; // second visual cue besides colour (colour-blind friendly)
}

const SERIES: Series[] = [
  { key: "created_work_orders", label: "Created Work Orders", color: "#2563eb", dashed: false },
  { key: "completed_work_orders", label: "Completed Work Orders", color: "#16a34a", dashed: true },
];

const MIN_LABEL_SPACING_PX = 52; // below this, x-axis labels would overlap
const EDGE_PADDING_PX = 14; // keeps first/last points off the axis line

export function WorkOrderTrendChart({ data }: { data: DailyWorkOrderCount[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(containerRef);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Guarantee left-to-right date order, whatever order the API sent.
  const points = useMemo(() => sortByDateAscending(data), [data]);

  // Missing values are skipped, so one bad value can't break the y-axis.
  const yScale = useMemo(
    () =>
      getYAxisScale(
        largestValidValue(
          points.flatMap((point) => [point.created_work_orders, point.completed_work_orders]),
        ),
      ),
    [points],
  );

  // ----- Layout (all in pixels) -----
  const isCompact = width < 520;
  const height = isCompact ? 250 : 300;
  const margin = { top: 16, right: 16, bottom: 52, left: isCompact ? 48 : 60 };
  const plotWidth = Math.max(0, width - margin.left - margin.right);
  const plotHeight = height - margin.top - margin.bottom;

  const usableWidth = Math.max(0, plotWidth - EDGE_PADDING_PX * 2);
  const stepX = points.length > 1 ? usableWidth / (points.length - 1) : 0;

  // Edge case: with one point, (length - 1) is 0, so centre it instead of dividing by zero.
  const xFor = (index: number) =>
    points.length > 1 ? EDGE_PADDING_PX + index * stepX : plotWidth / 2;
  const yFor = (value: number) => plotHeight - (value / yScale.max) * plotHeight;

  // On narrow screens show every 2nd (or 3rd…) date label so they don't overlap.
  const labelEvery = stepX > 0 ? Math.max(1, Math.ceil(MIN_LABEL_SPACING_PX / stepX)) : 1;

  // ----- Interaction -----

  // Mouse and touch: pick the date closest to the pointer's x position.
  function handlePointerMove(event: PointerEvent<SVGSVGElement>) {
    if (points.length === 0) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const xInPlot = event.clientX - bounds.left - margin.left;
    const rawIndex = stepX > 0 ? Math.round((xInPlot - EDGE_PADDING_PX) / stepX) : 0;
    setActiveIndex(clamp(rawIndex, 0, points.length - 1));
  }

  // Keyboard: arrow keys move between dates, so the tooltip isn't mouse-only.
  function handleKeyDown(event: KeyboardEvent<SVGSVGElement>) {
    const last = points.length - 1;
    const current = activeIndex ?? -1;
    const nextIndexByKey: Record<string, number> = {
      ArrowRight: Math.min(last, current + 1),
      ArrowLeft: Math.max(0, current - 1),
      Home: 0,
      End: last,
    };
    const next = nextIndexByKey[event.key];
    if (next === undefined) return;
    event.preventDefault(); // stop the page from scrolling
    setActiveIndex(next);
  }

  const activePoint = activeIndex !== null ? points[activeIndex] : undefined;

  // The parent shows its own empty message, but the chart shouldn't crash
  // if it's ever used without that check. (Placed after all hooks, as React requires.)
  if (points.length === 0) return null;

  return (
    <div className="db-chart">
      <ul className="db-chart__legend" aria-label="Legend">
        {SERIES.map((series) => (
          <li key={series.key}>
            <svg width="24" height="10" aria-hidden="true">
              <line
                x1="0" y1="5" x2="24" y2="5"
                stroke={series.color}
                strokeWidth="2.5"
                strokeDasharray={series.dashed ? "5 3" : undefined}
              />
            </svg>
            {series.label}
          </li>
        ))}
      </ul>

      <div ref={containerRef} className="db-chart__canvas">
        {/* Width 0 = not measured yet; drawing now would give a broken first frame. */}
        {width > 0 && (
          <svg
            width={width}
            height={height}
            role="img"
            aria-label={`Line chart of created and completed work orders per day, ${formatShortDate(points[0].date)} to ${formatShortDate(points[points.length - 1].date)}. Use the left and right arrow keys to read each day's values.`}
            tabIndex={0}
            onPointerMove={handlePointerMove}
            onPointerDown={handlePointerMove}
            // Edge case: on touch screens "leave" fires as soon as the finger lifts,
            // which would hide the tooltip instantly. Only clear it for a mouse;
            // on touch it stays until the user taps elsewhere (onBlur).
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") setActiveIndex(null);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setActiveIndex((current) => current ?? points.length - 1)}
            onBlur={() => setActiveIndex(null)}
            className="db-chart__svg"
          >
            <g transform={`translate(${margin.left}, ${margin.top})`}>
              {/* Horizontal grid lines + Y-axis numbers */}
              {yScale.ticks.map((tick) => (
                <g key={tick} transform={`translate(0, ${yFor(tick)})`}>
                  <line x1={0} x2={plotWidth} className="db-chart__grid" />
                  <text x={-10} dy="0.32em" textAnchor="end" className="db-chart__tick">
                    {tick}
                  </text>
                </g>
              ))}

              {/* X-axis line + date labels */}
              <line x1={0} x2={plotWidth} y1={plotHeight} y2={plotHeight} className="db-chart__axis" />
              {points.map((point, index) =>
                index % labelEvery === 0 ? (
                  <text
                    key={point.date}
                    x={xFor(index)}
                    y={plotHeight + 20}
                    textAnchor="middle"
                    className="db-chart__tick"
                  >
                    {formatShortDate(point.date)}
                  </text>
                ) : null,
              )}

              {/* Axis titles */}
              <text
                x={plotWidth / 2}
                y={plotHeight + 44}
                textAnchor="middle"
                className="db-chart__axis-title"
              >
                Date
              </text>
              <text
                transform={`translate(${-margin.left + 14}, ${plotHeight / 2}) rotate(-90)`}
                textAnchor="middle"
                className="db-chart__axis-title"
              >
                {/* The brief's exact wording; it fits even on a 360px phone. */}
                Number of Work Orders
              </text>

              {/* Vertical guide line at the active date */}
              {activeIndex !== null && (
                <line
                  x1={xFor(activeIndex)}
                  x2={xFor(activeIndex)}
                  y1={0}
                  y2={plotHeight}
                  className="db-chart__guide"
                />
              )}

              {/* The two lines and their points */}
              {SERIES.map((series) => (
                <g key={series.key}>
                  <path
                    // Shared with the mobile chart. A missing value leaves a gap.
                    d={buildLinePath(points.map((point) => point[series.key]), xFor, yFor)}
                    fill="none"
                    stroke={series.color}
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    strokeDasharray={series.dashed ? "6 4" : undefined}
                  />
                  {points.map((point, index) =>
                    isValidCount(point[series.key]) ? (
                      <circle
                        key={point.date}
                        cx={xFor(index)}
                        cy={yFor(point[series.key])}
                        r={index === activeIndex ? 5.5 : 3.5}
                        fill={index === activeIndex ? series.color : "#fff"}
                        stroke={series.color}
                        strokeWidth={2}
                      />
                    ) : null,
                  )}
                </g>
              ))}
            </g>
          </svg>
        )}

        {activePoint && activeIndex !== null && (
          <ChartTooltip
            point={activePoint}
            x={margin.left + xFor(activeIndex)}
            y={margin.top + highestPointY(activePoint, yFor, plotHeight)}
            chartWidth={width}
          />
        )}
      </div>

      {/* Screen readers: announce the values when the active date changes. */}
      <p className="visually-hidden" aria-live="polite">
        {activePoint ? describePoint(activePoint) : ""}
      </p>

      {/* Screen readers: the full data as a table (a chart alone isn't accessible).
          Wrapped in a div because tables ignore width:1px and would make the
          page scroll sideways on phones. */}
      <div className="visually-hidden">
        <table>
          <caption>Daily created and completed work orders</caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              {SERIES.map((series) => (
                <th key={series.key} scope="col">{series.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {points.map((point) => (
              <tr key={point.date}>
                <th scope="row">{formatShortDate(point.date)}</th>
                {SERIES.map((series) => (
                  <td key={series.key}>{formatCount(point[series.key])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface ChartTooltipProps {
  point: DailyWorkOrderCount;
  x: number; // pixel position of the active date inside the chart
  y: number; // pixel position of the higher of the two points
  chartWidth: number;
}

// Space the tooltip needs above a point (its height plus a small gap).
const TOOLTIP_ROOM_ABOVE = 100;
// Near the left/right edge a centred tooltip would be cut off.
const EDGE_ZONE = 130;

function ChartTooltip({ point, x, y, chartWidth }: ChartTooltipProps) {
  // Normally the tooltip sits above the highest point. Edge case: for a point
  // near the top of the chart (e.g. the peak, 25 on 11 Dec) there's no room
  // above, and it would cover the card's title. Then it goes BESIDE the point,
  // on the side with more space.
  let placement: string;
  if (y >= TOOLTIP_ROOM_ABOVE) {
    const align = x < EDGE_ZONE ? "start" : x > chartWidth - EDGE_ZONE ? "end" : "center";
    placement = `above db-tooltip--${align}`;
  } else {
    placement = x > chartWidth / 2 ? "side-left" : "side-right";
  }

  return (
    <div
      className={`db-tooltip db-tooltip--${placement}`}
      style={{ left: x, top: y }}
      aria-hidden="true" // the aria-live paragraph above reads the same values
    >
      <p className="db-tooltip__date">{formatShortDate(point.date)}</p>
      {SERIES.map((series) => (
        <p key={series.key} className="db-tooltip__row">
          <span className="db-tooltip__swatch" style={{ background: series.color }} />
          {series.label}
          <strong>{formatCount(point[series.key])}</strong>
        </p>
      ))}
    </div>
  );
}

function describePoint(point: DailyWorkOrderCount): string {
  return `${formatShortDate(point.date)}: ${formatCount(point.created_work_orders)} created, ${formatCount(point.completed_work_orders)} completed.`;
}

/** Pixel y of the higher of the two points on a date (ignoring missing values). */
function highestPointY(
  point: DailyWorkOrderCount,
  yFor: (value: number) => number,
  plotHeight: number,
): number {
  const ys = SERIES.map((series) => point[series.key]).filter(isValidCount).map(yFor);
  return ys.length > 0 ? Math.min(...ys) : plotHeight / 2;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
