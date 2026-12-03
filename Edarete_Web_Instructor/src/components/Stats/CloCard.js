import React from 'react';
import { StyleSheet } from '../../native';
import Text from '../Text';
import { useTheme } from '../../theme';
import { Card } from '../List';
import { KpiBar } from './KpiBar';
import { Legend } from './Legend';

// CloCard: the "Class attainment" card - one bar per CLO (course learning outcome) against
// a KPI line, with a key underneath.
//   kpi    the target percentage (the KPI line)
//   rows   [{ label: CLO code, value: class average percent or null }]
//   color  the course colour, used for bars at or above the KPI
//   right  an element on the right of the heading (a Bars / List switch)
//   empty  the text to show when there are no rows
export function CloCard({ kpi, rows, color, right, empty }) {
  const { colors } = useTheme();

  // The three entries of the key under the bars.
  const legendItems = [
    { label: 'Class average', color: color },
    { label: 'Below KPI', color: colors.dawn },
    { label: 'KPI ' + kpi + '%', kind: 'line' },
  ];

  let content;
  if (rows.length > 0) {
    content = (
      <>
        <KpiBar rows={rows} kpi={kpi} color={color} />
        <Legend style={styles.cloKey} items={legendItems} />
      </>
    );
  } else {
    content = (
      <Text style={[styles.empty, { color: colors.inkMute }]}>{empty}</Text>
    );
  }

  return (
    <Card title="Class attainment" right={right}>
      {content}
    </Card>
  );
}

const styles = StyleSheet.create({
  cloKey: { marginTop: 2 },
  empty: { fontSize: 13 },
});
