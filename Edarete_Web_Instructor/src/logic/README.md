# logic

Plain functions: data in, data out. No React, DOM, storage or network.
(A few read the clock to work out "today" or time left.)

Imports go one way: **screens -> hooks -> logic -> shared**.

## Where is it?

| Question | Look in |
|---|---|
| Pakistan time, reading server dates | `shared/portalTime.js` |
| Dates as words | `shared/dates.js` |
| Rounding, percentages | `shared/numbers.js` |
| Role and icon labels | `shared/labels.js` |
| Text checks without regular expressions | `shared/text.js` |
| Sign-in checks | `forms/login.js` |
| Component form, drop-lowest policy | `forms/component.js` |
| Is it a quiz, lab or assignment? | `forms/kinds.js` |
| New assessment: starting values | `assessment/defaults.js` |
| New assessment: checks | `assessment/validate.js` |
| Saving an assessment | `assessment/body.js` |
| Editing a saved assessment | `assessment/draft.js` |
| Questions, Bloom hints | `assessment/questions.js` |
| Questions to and from the server | `assessment/questionWire.js` |
| Entering marks | `marking/entry.js` |
| CLOs on questions | `marking/clo.js` |
| Home totals | `course/home.js` |
| Status of an assessment | `course/status.js` |
| "Closes in 2 days" | `course/countdown.js` |
| Students list | `course/people.js` |
| Timetable calendar | `schedule/calendar.js` |
| Add lectures | `schedule/lectures.js` |
| Averages, histogram | `stats/summary.js` |
| Weightage split | `stats/weightage.js` |

The rules were ported from the Edarete web app.
