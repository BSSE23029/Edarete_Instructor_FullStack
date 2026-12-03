import React from 'react';
import { StyleSheet, View } from '../../native';
import Text from '../Text';
import { useTheme } from '../../theme';

// Section: a big bold heading above a group of cards or lists.
//   title      the heading text
//   note       smaller grey text, shown just after the title (or on the right, see below)
//   noteRight  true = put the note on the right instead of after the title
//   right      any element on the right (e.g. a small Segmented switch)
export function Section({ title, note, noteRight, right }) {
  const { colors } = useTheme();
  const showNoteInline = note && !noteRight;
  const showNoteOnRight = note && noteRight;
  return (
    <View style={[styles.section, right && styles.withRight]}>
      <Text style={[styles.sectionTitle, { color: colors.ink }]}>
        {title}
        {showNoteInline ? (
          <Text style={[styles.sectionNote, { color: colors.inkMute }]}>
            {'  ' + note}
          </Text>
        ) : null}
      </Text>
      {showNoteOnRight ? (
        <Text style={[styles.sectionNote, { color: colors.inkMute }]}>
          {note}
        </Text>
      ) : null}
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 8,
    marginBottom: -6,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  withRight: { alignItems: 'center', marginBottom: 0 },
  sectionNote: { fontSize: 13, fontWeight: '400' },
});
