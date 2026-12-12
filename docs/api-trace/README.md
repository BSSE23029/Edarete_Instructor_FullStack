# API trace

How the instructor web app's API calls work, from screen to server and back. For developers.

| File | What it holds |
|---|---|
| [00-request-lifecycle.md](00-request-lifecycle.md) | One request end to end in `edarete` mode: web sealing, the Edarete_Node pipeline, the reply |
| [screens.md](screens.md) | Each screen's route and API calls, and the reverse table API -> screens |
| [01-endpoints.md](01-endpoints.md) | Summaries of `PATHS` entries 1-15 (`login` to `outline`) |
| [02-endpoints.md](02-endpoints.md) | Summaries of `PATHS` entries 16-29 (`staff` to `work`) and the signed storage PUT |
| `apis/` | One file per `PATHS` entry, listed below |

`NN` is the entry's position in `PATHS` ([client.js:19](vscode://file/Users/raza/Documents/GitHub/Edarete_Instructor_FullStack/Edarete_Web_Instructor/src/api/client.js:19)).

## Per-API files

- [01-login](apis/01-login.md)
- [02-home](apis/02-home.md)
- [03-item](apis/03-item.md)
- [04-marks](apis/04-marks.md)
- [05-saveMarks](apis/05-saveMarks.md)
- [06-clos](apis/06-clos.md)
- [07-attainment](apis/07-attainment.md)
- [08-classReport](apis/08-classReport.md)
- [09-component](apis/09-component.md)
- [10-componentUpdate](apis/10-componentUpdate.md)
- [11-componentDelete](apis/11-componentDelete.md)
- [12-timetable](apis/12-timetable.md)
- [13-lectures](apis/13-lectures.md)
- [14-outcomes](apis/14-outcomes.md)
- [15-outline](apis/15-outline.md)
- [16-staff](apis/16-staff.md)
- [17-addBundle](apis/17-addBundle.md)
- [18-bundle](apis/18-bundle.md)
- [19-studentReport](apis/19-studentReport.md)
- [20-activityClos](apis/20-activityClos.md)
- [21-gradingPreview](apis/21-gradingPreview.md)
- [22-gradingPublish](apis/22-gradingPublish.md)
- [23-gradingRevert](apis/23-gradingRevert.md)
- [24-itemDelete](apis/24-itemDelete.md)
- [25-suggest](apis/25-suggest.md)
- [26-upload](apis/26-upload.md)
- [27-uploadStart](apis/27-uploadStart.md)
- [28-uploadComplete](apis/28-uploadComplete.md)
- [29-work](apis/29-work.md)
