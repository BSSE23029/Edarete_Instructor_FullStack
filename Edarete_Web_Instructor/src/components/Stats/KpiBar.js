import React from 'react';
import { StyleSheet, View } from '../../native';
import Text from '../Text';
import { useTheme } from '../../theme';
import { clampPercent } from '../../logic/stats';

// KpiBar: one horizontal bar per CLO, with a thin line marking the KPI (the target).
// A bar below the KPI is drawn in the "dawn" warning colour; a CLO with no value shows "None".
//   rows   [{ label: CLO code, value: percent 0-100 or null }]
//   kpi    the target percentage
//   color  the colour of bars at or above the KPI
export function KpiBar({ rows, kpi, color }) {
  return (
    <View style={styles.clo}>
      {rows.map(row => (
        <KpiRow
          key={row.label}
          label={row.label}
          value={row.value}
          kpi={kpi}
          color={color}
        />
      ))}
    </View>
  );
}

// KpiRow: one CLO's row - the name, the bar with the KPI line, and the value on the right.
//   label  the CLO code
//   value  the percent 0-100, or null when there is no value yet
//   kpi    the target percentage
//   color  the bar colour at or above the target
function KpiRow({ label, value, kpi, color }) {
  const { colors } = useTheme();
  const hasValue = value != null;

  let fill = null;
  let valueText = 'None';
  let valueStyle = [styles.none, { color: colors.inkMute }];
  if (hasValue) {
    // Below the target = warning colour, otherwise the normal bar colour.
    const fillColor = value < kpi ? colors.dawn : color;
    fill = (
      <View
        style={[
          styles.trackFill,
          { width: clampPercent(value) + '%', backgroundColor: fillColor },
        ]}
      />
    );
    valueText = Math.round(value) + '%';
    valueStyle = [styles.cloValue, { color: colors.ink }];
  }

  return (
    <View style={styles.cloRow}>
      <Text
        style={[styles.cloName, { color: colors.inkMute }]}
        numberOfLines={1}
      >
        {label}
      </Text>
      <View style={[styles.track, { backgroundColor: colors.track }]}>
        {fill}
        {/* the KPI line, placed at the target percentage along the track */}
        <View
          style={[
            styles.kpi,
            { left: clampPercent(kpi) + '%', backgroundColor: colors.ink },
          ]}
        />
      </View>
      <Text style={valueStyle}>{valueText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  clo: { gap: 12 },
  cloRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cloName: { width: 58, fontSize: 13 },
  track: { flex: 1, height: 8, borderRadius: 4 },
  trackFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: 4,
  },
  kpi: { position: 'absolute', top: -4, bottom: -4, width: 2, opacity: 0.5 },
  cloValue: {
    width: 56,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  none: { width: 56, textAlign: 'right', fontSize: 13, fontWeight: '500' },
});
