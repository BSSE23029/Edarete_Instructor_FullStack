import React from 'react';
import { StyleSheet, View } from '../../native';
import Text from '../Text';
import { useTheme } from '../../theme';
import shared from './styles';

// PageTitle: a tab's big page title, with a note or element on the right.
//   title  the page title ("Courses", "Mark", "Students")
//   note   small grey text on the right (e.g. "3 courses this semester")
//   right  an element to show on the right instead of the note (e.g. a Filters button)
export function PageTitle({ title, note, right }) {
  const { colors } = useTheme();

  // The right side: the `right` element if given, else the note text.
  let rightSide = null;
  if (right) {
    rightSide = right;
  } else if (note) {
    rightSide = (
      <Text style={[shared.topSub, { color: colors.inkMute }]}>{note}</Text>
    );
  }

  return (
    <View style={styles.page}>
      <Text style={[shared.pageTitle, { color: colors.ink }]} numberOfLines={1}>
        {title}
      </Text>
      {rightSide}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 6,
  },
});
