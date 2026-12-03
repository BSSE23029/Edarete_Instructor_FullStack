import { StyleSheet } from '../../native';

// Styles that several controls share:
//   fill     take up the remaining space
//   pressed  the shrink-and-fade look while a finger is on a button
//   box      the bordered row of a text box or a select
//   input    the text inside that box
//   small    the 13px label / help line
export default StyleSheet.create({
  fill: { flex: 1 },
  pressed: { transform: [{ scale: 0.97 }], opacity: 0.85 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  input: { flex: 1, fontSize: 14.5, paddingVertical: 10, paddingHorizontal: 0 },
  small: { fontSize: 13 },
});
