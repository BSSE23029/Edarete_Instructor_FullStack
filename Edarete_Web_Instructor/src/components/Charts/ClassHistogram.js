import React from 'react';
import { markHistogram } from '../../logic/stats/summary';
import { ColumnChart } from './ColumnChart';

// ClassHistogram: how a class's marks are spread out - how many students fall in each
// 10% band (0-9, 10-19, ...). Bands below the pass mark are drawn faint.
//   values  the students' marks in percent (0-100), one per student
//   color   the bar colour (the course colour)
//   pass    the pass mark in percent; a band that ends at or below it is faint
export function ClassHistogram({ values, color, pass }) {
  // [{ label: '0', count }, { label: '10', count }, ...] - ten bands out of 100
  const bands = markHistogram(values, 100);

  // The biggest band count (at least 1, so we never divide by 0).
  let biggestCount = 1;
  for (let i = 0; i < bands.length; i++) {
    if (bands[i].count > biggestCount) {
      biggestCount = bands[i].count;
    }
  }

  // One column per band. The tallest band fills the chart (100%), the others are
  // scaled against it.
  const rows = [];
  for (let i = 0; i < bands.length; i++) {
    const band = bands[i];
    const bandStart = Number(band.label);
    rows.push({
      label: band.label,
      value: (100 * band.count) / biggestCount,
      color: color,
      dim: bandStart + 10 <= pass,
    });
  }

  return <ColumnChart rows={rows} />;
}
