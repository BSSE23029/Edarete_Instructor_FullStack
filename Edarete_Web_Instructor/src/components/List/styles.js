import { StyleSheet } from '../../native';

// Styles more than one list piece uses: the bordered list card and the hairline between rows.
export default StyleSheet.create({
  // WEB CHANGE: a bordered panel with full-width dividers (the phone drew iOS inset groups)
  list: { borderRadius: 12, overflow: 'hidden', borderWidth: 1 },
  divider: { height: StyleSheet.hairlineWidth },
});
