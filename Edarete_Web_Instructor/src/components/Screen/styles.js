// Styles more than one piece of the frame uses (a growing column, the muted 13px line, the
// page title, the centred state text).
export default {
  grow: { flex: 1, minWidth: 0 },
  topSub: { fontSize: 13 },
  pageTitle: {
    fontSize: 26,
    fontWeight: 700,
    letterSpacing: -0.5,
    flexShrink: 1,
    minWidth: 0,
  },
  stateText: { fontSize: 13, textAlign: 'center', maxWidth: 420 },
};
