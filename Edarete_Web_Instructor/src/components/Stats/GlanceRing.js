import React from 'react';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Text from '../Text';
import { useTheme } from '../../theme';
import { Donut } from '../Charts';
import { clampPercent } from '../../logic/stats/summary';
import { focusRing, hoverVeil, tap } from '../style';

// GlanceRing: one ring (a Donut 78px wide, 8px thick) with a figure inside and a label under it.
//   label    the text under the ring ("To grade", "Class result", ...)
//   value    the text inside the ring, already formatted ("72%", "3", "4/6")
//   percent  how full the ring is, 0-100 (null counts as 0); ignored when `parts` is given
//   parts    [{ value, color }] - several coloured slices instead of one percent
//   color    the colour of the filled part (default: the accent colour)
//   onPress  if given, the ring can be tapped
//   testID   an id for tests
export function GlanceRing({
  label,
  value,
  percent,
  parts,
  color,
  onPress,
  testID,
}) {
  const { colors } = useTheme();

  // The slices of the ring: the given parts, or a filled part plus the empty rest.
  let slices = parts;
  if (!slices) {
    const fillColor = color || colors.primary;
    const filled = clampPercent(percent);
    slices = [
      { value: filled, color: fillColor },
      { value: 100 - filled, color: colors.track },
    ];
  }

  const content = (
    <>
      <Donut parts={slices} size={78} thickness={8} value={value} />
      <Text
        style={{ fontSize: 13, fontWeight: 500, maxWidth: '100%', color: colors.inkMute }}
        numberOfLines={1}
      >
        {label}
      </Text>
    </>
  );
  const box = { flex: '1 1 0%', minWidth: 0, alignItems: 'center', gap: 8 };

  if (!onPress) {
    return (
      <Stack style={box} data-testid={testID}>
        {content}
      </Stack>
    );
  }

  return (
    <ButtonBase
      component="div"
      onClick={tap(onPress)}
      data-testid={testID}
      sx={{ flexDirection: 'column', '&:active': { opacity: 0.7 }, ...hoverVeil, ...focusRing }}
      style={box}
    >
      {content}
    </ButtonBase>
  );
}
