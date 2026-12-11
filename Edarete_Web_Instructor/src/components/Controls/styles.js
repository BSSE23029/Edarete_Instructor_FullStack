// Styles that several controls share:
//   fill     take up the remaining space
//   box      the bordered row of a text box or a select
//   input    the text inside that box
//   small    the 13px label / help line
export default {
  fill: { flex: 1 },
  box: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderStyle: 'solid',
    borderRadius: 8,
    paddingInline: 12,
  },
  input: { flex: 1, fontSize: 14.5, paddingBlock: 10, paddingInline: 0 },
  small: { fontSize: 13 },
};
