import React from 'react';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Text from '../Text';
import { useTheme } from '../../theme';
import { flat, focusRing, hoverVeil, tap } from '../style';

// Segmented: an iOS-style switch (MUI ToggleButtonGroup). A grey track holds one segment per
// option, and the picked segment is raised on a lighter background. An option's count is drawn
// under its label.
//   options   the segments: [{ key, label, count? }]
//   value     the key of the picked segment
//   onChange  called with the tapped segment's key
//   size      text size: 13 (default), or 12 / 11 where space is tight
//   compact   true = the small switch beside a heading: 12px text, each segment only as wide
//             as its label
//   style     extra CSS style for the track
//   testID    a name tests use to find the switch; each segment gets `${testID}-${key}`
export function Segmented({
  options,
  value,
  onChange,
  size = 13,
  compact,
  style,
  testID,
}) {
  const { colors } = useTheme();
  const fontSize = compact ? 12 : size;

  return (
    <ToggleButtonGroup
      exclusive
      value={value}
      data-testid={testID}
      sx={{
        display: 'flex',
        flexShrink: 0,
        padding: '3px',
        borderRadius: '8px',
        backgroundColor: colors.segment,
      }}
      style={flat(style)}
    >
      {options.map(option => {
        const isPicked = option.key === value;
        const textColor = isPicked ? colors.segmentOnText : colors.inkSecondary;
        const background = isPicked ? colors.segmentOn : 'transparent';

        return (
          <ToggleButton
            key={option.key}
            value={option.key}
            onClick={tap(() => onChange(option.key))}
            data-testid={testID ? `${testID}-${option.key}` : undefined}
            sx={{
              '&&': {
                border: 0,
                margin: 0,
                borderRadius: '6px',
                flex: compact ? '0 0 auto' : '1 1 0%',
                minWidth: 0,
                flexDirection: 'column',
                padding: compact ? '4px 10px' : '7px 4px',
                textTransform: 'none',
                lineHeight: 'normal',
                backgroundColor: background,
                boxShadow: isPicked ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
              },
              ...hoverVeil,
              ...focusRing,
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                maxWidth: '100%',
                fontWeight: isPicked ? 600 : 500,
                fontSize: fontSize,
                color: textColor,
              }}
            >
              {option.label}
            </Text>
            {/* a count sits on its own line under the label, so five labels fit a phone */}
            {option.count != null ? (
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  color: textColor,
                }}
              >
                {option.count}
              </Text>
            ) : null}
          </ToggleButton>
        );
      })}
    </ToggleButtonGroup>
  );
}
