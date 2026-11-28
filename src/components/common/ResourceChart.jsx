import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

/**
 * Universal SVG Bar / Comparison Chart for EcoWise.
 * Displays resource consumption trends with labels, units, and legends.
 */
export default function ResourceChart({
  title = 'Resource Consumption Trend',
  subtitle,
  data = [], // [{ label: 'Mon', value: 8.5, secondaryValue?: 40 }]
  unit = 'kWh',
  secondaryUnit = 'L',
  primaryColor = COLORS.solarAmber,
  secondaryColor = COLORS.waterBlue,
  primaryLegend = 'Electricity',
  secondaryLegend = 'Water',
  showSecondary = false,
  height = 160,
  emptyMessage = 'No consumption data recorded for this period.',
}) {
  const chartHeight = height;
  const chartWidth = 320;
  const paddingBottom = 26;
  const paddingTop = 16;
  const plotHeight = chartHeight - paddingBottom - paddingTop;

  const hasData =
    Array.isArray(data) &&
    data.length > 0 &&
    data.some((d) => (d.value || 0) > 0 || (d.secondaryValue || 0) > 0);

  if (!hasData) {
    return (
      <View style={[styles.card, SHADOWS.card]}>
        <View style={styles.headerRow}>
          <Text style={styles.titleText}>{title}</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Ionicons name="bar-chart-outline" size={32} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>{emptyMessage}</Text>
        </View>
      </View>
    );
  }

  // Calculate scaling max
  const maxValue = Math.max(
    ...data.map((d) => d.value || 0),
    showSecondary ? Math.max(...data.map((d) => d.secondaryValue || 0)) : 0,
    1
  );

  const barWidth = showSecondary ? 10 : 18;
  const colWidth = chartWidth / data.length;

  return (
    <View style={[styles.card, SHADOWS.card]}>
      {/* Header & Legends */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.titleText}>{title}</Text>
          {subtitle ? <Text style={styles.subtitleText}>{subtitle}</Text> : null}
        </View>

        <View style={styles.legendContainer}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: primaryColor }]} />
            <Text style={styles.legendText}>
              {primaryLegend} ({unit})
            </Text>
          </View>
          {showSecondary && (
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: secondaryColor }]} />
              <Text style={styles.legendText}>
                {secondaryLegend} ({secondaryUnit})
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* SVG Chart Rendering */}
      <View style={styles.chartWrapper}>
        <Svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
          {/* Baseline Grid Line */}
          <Line
            x1="0"
            y1={chartHeight - paddingBottom}
            x2={chartWidth}
            y2={chartHeight - paddingBottom}
            stroke={COLORS.borderSubtle}
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* 50% Mid Grid Line */}
          <Line
            x1="0"
            y1={chartHeight - paddingBottom - plotHeight / 2}
            x2={chartWidth}
            y2={chartHeight - paddingBottom - plotHeight / 2}
            stroke={COLORS.borderSubtle}
            strokeWidth="0.8"
            strokeDasharray="3 3"
          />

          {data.map((item, index) => {
            const x = index * colWidth + colWidth / 2;
            const primaryBarH = Math.max(3, ((item.value || 0) / maxValue) * plotHeight);
            const primaryY = chartHeight - paddingBottom - primaryBarH;

            if (showSecondary) {
              const secBarH = Math.max(
                3,
                ((item.secondaryValue || 0) / maxValue) * plotHeight
              );
              const secY = chartHeight - paddingBottom - secBarH;

              return (
                <React.Fragment key={index}>
                  {/* Primary Bar */}
                  <Rect
                    x={x - barWidth - 1}
                    y={primaryY}
                    width={barWidth}
                    height={primaryBarH}
                    fill={primaryColor}
                    rx="3"
                  />
                  {/* Secondary Bar */}
                  <Rect
                    x={x + 1}
                    y={secY}
                    width={barWidth}
                    height={secBarH}
                    fill={secondaryColor}
                    rx="3"
                  />
                  {/* Label */}
                  <SvgText
                    x={x}
                    y={chartHeight - 6}
                    fontSize="10"
                    fill={COLORS.textTertiary}
                    textAnchor="middle"
                    fontWeight="600"
                  >
                    {item.label}
                  </SvgText>
                </React.Fragment>
              );
            }

            return (
              <React.Fragment key={index}>
                {/* Single Bar */}
                <Rect
                  x={x - barWidth / 2}
                  y={primaryY}
                  width={barWidth}
                  height={primaryBarH}
                  fill={primaryColor}
                  rx="4"
                />
                {/* Value on top of bar if space */}
                {item.value > 0 && (
                  <SvgText
                    x={x}
                    y={Math.max(12, primaryY - 4)}
                    fontSize="9"
                    fill={COLORS.textPrimary}
                    textAnchor="middle"
                    fontWeight="700"
                  >
                    {item.value}
                  </SvgText>
                )}
                {/* Bottom Label */}
                <SvgText
                  x={x}
                  y={chartHeight - 6}
                  fontSize="10"
                  fill={COLORS.textTertiary}
                  textAnchor="middle"
                  fontWeight="600"
                >
                  {item.label}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
    flexWrap: 'wrap',
    gap: 8,
  },
  titleText: {
    fontSize: TYPOGRAPHY.sizes.sm + 1,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
  },
  subtitleText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  legendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 10,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
  },
  chartWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  emptyContainer: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});
