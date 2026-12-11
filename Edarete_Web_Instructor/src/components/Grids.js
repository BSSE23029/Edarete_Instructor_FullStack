import React from 'react';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Text from './Text';
import Icon from './Icon';
import { useTheme } from '../theme';
import { focusRing, hoverVeil, tap } from './style';

// WeekStrip: the timetable's week picker - a "<" to go to the week before, the seven days
// (the picked day highlighted), and a ">" to go to the week after.
//   days      the week to show, Monday first: [{ key, name ('Monday'), num }]
//   value     the key of the picked day
//   onChange  called with the tapped day's key
//   onMove    called with -1 (the week before) or 1 (the week after)
// Test ids: each day is "week-<key>", the arrows are "week-prev" and "week-next".
export function WeekStrip({ days, value, onChange, onMove }) {
  const { colors } = useTheme();
  return (
    <Stack direction="row" style={{ alignItems: 'center', gap: 4 }}>
      <WeekArrow
        icon="chevron-back"
        testID="week-prev"
        color={colors.inkMute}
        onPress={() => onMove(-1)}
      />
      {days.map(day => {
        const isPicked = day.key === value;
        // The picked day is a solid accent cell with light text.
        const nameColor = isPicked ? colors.onPrimary : colors.inkMute;
        const numberColor = isPicked ? colors.onPrimary : colors.ink;
        return (
          <ButtonBase
            key={day.key}
            component="div"
            onClick={tap(() => onChange(day.key))}
            data-testid={'week-' + day.key}
            aria-pressed={isPicked}
            sx={{
              flex: '1 1 0%',
              flexDirection: 'column',
              paddingBlock: '8px',
              borderRadius: '12px',
              backgroundColor: isPicked ? colors.primary : 'transparent',
              '&:active': { opacity: 0.6 },
              ...hoverVeil,
              ...focusRing,
            }}
          >
            <Text style={{ fontSize: 11, color: nameColor }}>
              {/* the first three letters: "Mon", "Tue", ... */}
              {String(day.name).slice(0, 3)}
            </Text>
            <Text
              style={{
                fontSize: 14,
                fontWeight: 500,
                fontVariantNumeric: 'tabular-nums',
                color: numberColor,
              }}
            >
              {day.num}
            </Text>
          </ButtonBase>
        );
      })}
      <WeekArrow
        icon="chevron-forward"
        testID="week-next"
        color={colors.inkMute}
        onPress={() => onMove(1)}
      />
    </Stack>
  );
}

// WeekArrow: the "<" or ">" button at either end of the strip.
//   icon     'chevron-back' or 'chevron-forward'
//   testID   an id for tests
//   color    the icon's colour
//   onPress  called when tapped
function WeekArrow({ icon, testID, color, onPress }) {
  return (
    <IconButton
      onClick={tap(onPress)}
      data-testid={testID}
      aria-label={icon === 'chevron-back' ? 'Previous week' : 'Next week'}
      sx={{ padding: '8px 0', borderRadius: 0, '&:active': { opacity: 0.6 }, ...focusRing }}
    >
      <Icon name={icon} size={16} color={color} />
    </IconButton>
  );
}
