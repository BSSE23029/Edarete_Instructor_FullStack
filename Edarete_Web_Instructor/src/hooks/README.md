# hooks

React state and effects. Hooks call `../logic` for the rules; screens call hooks and draw.

| File | What it does |
|---|---|
| `data/useApi.js` | Loads one GET endpoint and ignores out-of-date responses |
| `data/useCourses.js` | All courses, the course list, one course |
| `forms/useForm.js` | Values and errors of a form |
| `forms/useMarkSheet.js` | The mark sheet: entries, unsaved changes, save |
| `forms/usePhotoPicker.js` | Picks a photo |
| `ui/navigation.js` | Back, form dialogs, reload on return, unsaved-changes warning |
| `ui/useWide.js` | Desktop width and dark mode |

`index.js` re-exports the common ones, so screens can import from `../hooks`.
