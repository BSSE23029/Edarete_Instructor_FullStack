import { StyleSheet } from '../../native';

// Styles more than one piece of the frame uses (a growing column, the muted 13px line, the
// 30/700 page title, the centred state text).
export default StyleSheet.create({
  grow: { flex: 1, minWidth: 0 },
  topSub: { fontSize: 13 },
  pageTitle: {
    fontSize: 26, // WEB CHANGE: a desktop page title (the phone's iOS large title was 30)
    fontWeight: '700',
    letterSpacing: -0.5,
    flexShrink: 1,
  },
  stateText: { fontSize: 13, textAlign: 'center', maxWidth: 420 },
});
