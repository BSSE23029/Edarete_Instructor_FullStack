import React from 'react';
import { StyleSheet, View } from '../../native';
import Icon from '../Icon';
import { useTheme, chipColours } from '../../theme';
import { courseTone } from './courseTone';

// IconTile: a 34px rounded square with an icon in it (.ico), shown at the start of a list row.
//   name    the icon name
//   tone    left out = accent colours; 'warn' = amber; 'plain' = no background, 22px wide,
//           and the icon in `color` (or muted grey)
//   color   a component colour for the tile, or a course colour when `course` is set
//   course  true = `color` is a course colour
export function IconTile({ name, tone, color, course }) {
  const { colors, dark } = useTheme();

  // Pick the tile's background and icon colour.
  let background;
  let iconColour;
  if (tone === 'plain') {
    background = 'transparent';
    iconColour = color || colors.inkMute;
  } else if (color && course) {
    const courseColours = courseTone(color, dark, colors.card);
    background = courseColours.tint;
    iconColour = courseColours.text;
  } else if (color) {
    const componentColours = chipColours(color, dark);
    background = componentColours.tint;
    iconColour = componentColours.ink;
  } else if (tone === 'warn') {
    background = colors.warningSoft;
    iconColour = colors.warning;
  } else {
    background = colors.primaryTint;
    iconColour = colors.primary;
  }

  return (
    <View
      style={[
        styles.tile,
        { backgroundColor: background },
        tone === 'plain' && styles.plainTile,
      ]}
    >
      <Icon name={name} size={18} color={iconColour} />
    </View>
  );
}

const styles = StyleSheet.create({
  plainTile: { width: 22 },
  tile: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
