import { useMemo, useState } from "react";
import { StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from "react-native";
import Svg, { Circle, G, Line, Path, Text as SvgText } from "react-native-svg";
import { buildLinePath, getYAxisScale, largestValidValue } from "../../src/shared/dashboard/chartScale";
import {
  formatCount,
  formatShortDate,
  isValidCount,
  sortByDateAscending,
} from "../../src/shared/dashboard/logic";
import type { DailyWorkOrderCount } from "../../src/shared/dashboard/types";
import { colors } from "../theme";

/**
 * Mobile line chart. Same steps as the web chart, and the SAME shared maths
 * (sortByDateAscending, getYAxisScale, formatShortDate):
 *   1. measure the width (onLayout, the RN equivalent of ResizeObserver)
 *   2. turn data into x/y pixels
 *   3. draw with react-native-svg (included in Expo Go)
 *   4. tap or drag to choose a date and show its values
 */

type SeriesKey = "created_work_orders" | "completed_work_orders";

const SERIES: { key: SeriesKey; label: string; color: string; dashed: boolean }[] = [
  { key: "created_work_orders", label: "Created", color: colors.created, dashed: false },
  { key: "completed_work_orders", label: "Completed", color: colors.completed, dashed: true },
];

const HEIGHT = 230;
const MARGIN = { top: 12, right: 12, bottom: 30, left: 34 };
const EDGE_PADDING = 10;
const MIN_LABEL_SPACING = 46;
const TOOLTIP_WIDTH = 150;

export function TrendChart({ data }: { data: DailyWorkOrderCount[] }) {
  const [width, setWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const points = useMemo(() => sortByDateAscending(data), [data]);
  const yScale = useMemo(() => {
    // Missing values are skipped, so one bad value can't break the y-axis.
    const largest = largestValidValue(
      points.flatMap((point) => [point.created_work_orders, point.completed_work_orders]),
    );
    return getYAxisScale(largest, 4); // 4 ticks: less crowded on a phone
  }, [points]);

  const plotWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const stepX = points.length > 1 ? (plotWidth - EDGE_PADDING * 2) / (points.length - 1) : 0;

  const xFor = (index: number) => (points.length > 1 ? EDGE_PADDING + index * stepX : plotWidth / 2);
  const yFor = (value: number) => plotHeight - (value / yScale.max) * plotHeight;
  const labelEvery = stepX > 0 ? Math.max(1, Math.ceil(MIN_LABEL_SPACING / stepX)) : 1;

  function handleLayout(event: LayoutChangeEvent) {
    setWidth(Math.floor(event.nativeEvent.layout.width));
  }

  // Touch: pick the date nearest to the finger. Works for a tap and while dragging.
  function handleTouch(event: GestureResponderEvent) {
    if (points.length === 0 || stepX === 0) {
      setActiveIndex(points.length ? 0 : null);
      return;
    }
    const xInPlot = event.nativeEvent.locationX - MARGIN.left;
    const index = Math.round((xInPlot - EDGE_PADDING) / stepX);
    setActiveIndex(Math.min(points.length - 1, Math.max(0, index)));
  }

  const active = activeIndex !== null ? points[activeIndex] : undefined;
  if (points.length === 0) return null;

  // Put the tooltip BESIDE the guide line (on the side with more room), so it
  // never covers the points the user just selected, and keep it inside the chart.
  const guideX = activeIndex !== null ? MARGIN.left + xFor(activeIndex) : 0;
  const preferredLeft = guideX < width / 2 ? guideX + 10 : guideX - 10 - TOOLTIP_WIDTH;
  const tooltipLeft = Math.min(Math.max(preferredLeft, 0), Math.max(0, width - TOOLTIP_WIDTH));

  return (
    <View>
      <View style={styles.legend}>
        {SERIES.map((series) => (
          <View key={series.key} style={styles.legendItem}>
            <Svg width={22} height={8}>
              <Line x1={0} y1={4} x2={22} y2={4} stroke={series.color} strokeWidth={2.5}
                strokeDasharray={series.dashed ? "5 3" : undefined} />
            </Svg>
            <Text style={styles.legendText}>{series.label} Work Orders</Text>
          </View>
        ))}
      </View>

      <Text style={styles.hint} numberOfLines={1}>{active ? describe(active) : "Tap or drag on the chart to see a day's values."}</Text>

      <View
        onLayout={handleLayout}
        style={styles.canvas}
        // Responder events: this view handles the touch, and lets the page
        // scroll take over if the user starts a vertical swipe.
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={handleTouch}
        onResponderMove={handleTouch}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`Line chart of created and completed work orders per day, ${formatShortDate(points[0].date)} to ${formatShortDate(points[points.length - 1].date)}.`}
      >
        {/* pointerEvents="none": touches always land on the canvas View, so
            locationX is measured from the chart's left edge, not from a line or dot. */}
        {width > 0 && (
          <View pointerEvents="none">
          <Svg width={width} height={HEIGHT}>
            <G x={MARGIN.left} y={MARGIN.top}>
              {yScale.ticks.map((tick) => (
                <G key={tick}>
                  <Line x1={0} x2={plotWidth} y1={yFor(tick)} y2={yFor(tick)} stroke="#eef2f7" />
                  <SvgText x={-8} y={yFor(tick) + 4} fontSize={11} fill={colors.textMuted} textAnchor="end">
                    {tick}
                  </SvgText>
                </G>
              ))}

              <Line x1={0} x2={plotWidth} y1={plotHeight} y2={plotHeight} stroke="#cbd5e1" />
              {points.map((point, index) =>
                index % labelEvery === 0 ? (
                  <SvgText key={point.date} x={xFor(index)} y={plotHeight + 18} fontSize={11}
                    fill={colors.textMuted} textAnchor="middle">
                    {formatShortDate(point.date)}
                  </SvgText>
                ) : null,
              )}

              {activeIndex !== null && (
                <Line x1={xFor(activeIndex)} x2={xFor(activeIndex)} y1={0} y2={plotHeight}
                  stroke="#94a3b8" strokeDasharray="3 3" />
              )}

              {SERIES.map((series) => (
                <G key={series.key}>
                  <Path
                    // Same shared helper as web: a missing value leaves a gap.
                    d={buildLinePath(points.map((p) => p[series.key]), xFor, yFor)}
                    fill="none"
                    stroke={series.color}
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                    strokeDasharray={series.dashed ? "6 4" : undefined}
                  />
                  {points.map((p, i) =>
                    isValidCount(p[series.key]) ? (
                      <Circle key={p.date} cx={xFor(i)} cy={yFor(p[series.key])}
                        r={i === activeIndex ? 5.5 : 3.5}
                        fill={i === activeIndex ? series.color : "#ffffff"}
                        stroke={series.color} strokeWidth={2} />
                    ) : null,
                  )}
                </G>
              ))}
            </G>
          </Svg>
          </View>
        )}

        {active && (
          <View pointerEvents="none" style={[styles.tooltip, { left: tooltipLeft }]}>
            <Text style={styles.tooltipDate}>{formatShortDate(active.date)}</Text>
            {SERIES.map((series) => (
              <View key={series.key} style={styles.tooltipRow}>
                <View style={[styles.swatch, { backgroundColor: series.color }]} />
                <Text style={styles.tooltipText}>{series.label}</Text>
                <Text style={styles.tooltipValue}>{formatCount(active[series.key])}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={styles.axisTitles}>
        <Text style={styles.axisTitle}>Y: Number of Work Orders</Text>
        <Text style={styles.axisTitle}>X: Date</Text>
      </View>
    </View>
  );
}

function describe(point: DailyWorkOrderCount): string {
  return `${formatShortDate(point.date)}: ${formatCount(point.created_work_orders)} created, ${formatCount(point.completed_work_orders)} completed.`;
}

const styles = StyleSheet.create({
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    marginBottom: 6,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendText: {
    fontSize: 13,
    color: colors.text,
  },
  hint: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 4,
  },
  canvas: {
    position: "relative", // the tooltip is placed inside this box
    height: HEIGHT,
  },
  tooltip: {
    position: "absolute",
    top: 0,
    width: TOOLTIP_WIDTH,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#0f172a",
  },
  tooltipDate: {
    color: "#ffffff",
    fontWeight: "700",
    marginBottom: 4,
  },
  tooltipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  swatch: {
    width: 9,
    height: 9,
    borderRadius: 2,
  },
  tooltipText: {
    flex: 1,
    color: "#e2e8f0",
    fontSize: 13,
  },
  tooltipValue: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 13,
  },
  axisTitles: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 2,
  },
  axisTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textMuted,
  },
});
