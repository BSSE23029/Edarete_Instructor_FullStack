import React from 'react';
import { STATUS } from '../../logic/course/status';
import { Chip } from './Chip';

// StatusChip: an assessment's status as a chip, with the wording and colour from STATUS in
// logic/course/status.
//   status  a STATUS key: 'upcoming' | 'open' | 'late_open' | 'closed' | 'mark' | 'graded'
export function StatusChip({ status }) {
  const { label, tone } = STATUS[status];
  return <Chip label={label} tone={tone} />;
}
