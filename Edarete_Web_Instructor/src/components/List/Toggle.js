import React from 'react';
import Switch from '@mui/material/Switch';
import { useTheme } from '../../theme';

// Toggle: an on/off switch (MUI Switch: a 46x28 track with a white thumb; green when on).
// Item draws it when given its `toggle` prop.
//   value     true = on, false = off
//   onChange  called with the new value (true or false) when tapped
//   disabled  true = faded and cannot be tapped
//   testID    an id for tests
export function Toggle({ value, onChange, disabled, testID }) {
  const { colors } = useTheme();

  return (
    <Switch
      checked={Boolean(value)}
      disabled={disabled}
      onChange={(event, checked) => {
        if (onChange) onChange(checked);
      }}
      onClick={e => e.stopPropagation()} // the switch must not also press its row
      data-testid={testID}
      sx={{
        width: 46,
        height: 28,
        padding: 0,
        flexShrink: 0,
        opacity: disabled ? 0.5 : 1,
        '& .MuiSwitch-switchBase': {
          padding: '2px',
          '&.Mui-checked': { transform: 'translateX(18px)' },
          '&.Mui-checked + .MuiSwitch-track': {
            backgroundColor: colors.success,
            opacity: 1,
          },
          '&.Mui-disabled + .MuiSwitch-track': { opacity: 1 },
        },
        '& .MuiSwitch-thumb': {
          width: 24,
          height: 24,
          color: '#ffffff',
          backgroundColor: '#ffffff',
          boxShadow: '0 1px 2px rgba(0,0,0,0.15)',
        },
        '& .MuiSwitch-track': {
          borderRadius: '14px',
          backgroundColor: colors.track,
          opacity: 1,
        },
      }}
    />
  );
}
