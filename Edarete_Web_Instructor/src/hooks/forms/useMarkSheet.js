// State and saving for one assessment's mark sheet. Rules live in logic/marking.
// Used by: MarksScreen, StudentWorkScreen.
import { useApi } from '../data/useApi';
import { PATHS } from '../../api/client';
import { useState, useEffect } from 'react';
import { outOfOf, initialEntries, cleanMark, checkEntry, markRow } from '../../logic/marking/entry';
import { showAlert } from '../../ui/alert';
import { saveMarks } from '../../store';

// ---------- useMarkSheet: one assessment's mark sheet ----------
//
// Shared by MarksScreen (quick marking) and StudentWorkScreen (one student's work).
//
//   const sheet = useMarkSheet(subComponentId);
//
//   GET  /marking/subcomponent?subComponentId=
//        -> the questions, the students and their saved marks
//   sheet.save(ids) -> POST /marking/savemarks (store.saveMarks) for those students only
//
// What it gives back:
//   data, loading, error, refreshing, reload - from useApi (so <Screen load={sheet}> works)
//   sub        the assessment itself (name, course code, deadline, questions)
//   questions  its questions ([] when it is marked as one number)
//   students   one row per enrolled student
//   outOf      the assessment's total marks
//   entries    what has been typed: { [enrollmentId]: { total: '7', q: { [questionId]: '3' } } }
//   dirty      the enrollmentIds whose marks changed and are not saved yet
//   edit(id, questionId, text)  type a mark (see below)
//   save(ids)  save some students (see below)
//   saving     true while a save is on its way
export function useMarkSheet(subComponentId) {
  const api = useApi(PATHS.marks, { subComponentId });
  const [entries, setEntries] = useState({});
  const [dirty, setDirty] = useState([]);
  const [saving, setSaving] = useState(false);

  let sub = null;
  let students = [];
  if (api.data) {
    sub = api.data.subcomponent;
    if (api.data.students) {
      students = api.data.students;
    }
  }
  let questions = [];
  if (sub && sub.questions) {
    questions = sub.questions;
  }
  const outOf = outOfOf(sub);

  // When fresh figures arrive from the server, they replace whatever was typed.
  useEffect(() => {
    let fresh;
    if (api.data) {
      fresh = api.data.students;
    }
    setEntries(initialEntries(fresh));
    setDirty([]);
  }, [api.data]);

  // edit: one mark box was typed in.
  //   id          the student's enrollmentId
  //   questionId  the question being marked, or null for the student's total
  //               (MarksScreen and StudentWork's Total row pass null)
  //   text        what is in the box now
  function edit(id, questionId, text) {
    const value = cleanMark(text);
    setEntries(prev => {
      const oldRow = prev[id];
      // copy the row (Object.assign({}, x) makes a shallow copy) so React sees a new object
      const newRow = Object.assign({}, oldRow);
      if (questionId) {
        newRow.q = Object.assign({}, oldRow.q); // copy the question marks too
        newRow.q[questionId] = value;
      } else {
        newRow.total = value;
      }
      const next = Object.assign({}, prev); // copy the whole sheet, then swap in the new row
      next[id] = newRow;
      return next;
    });
    // remember that this student changed (only once)
    setDirty(prev => {
      if (prev.includes(id)) {
        return prev;
      }
      return prev.concat([id]);
    });
  }

  // save: send some students' marks to the server.
  //   ids  the enrollmentIds to save; left out = every changed one (dirty).
  //        MarksScreen's Save leaves it out; StudentWork's "Save, next" sends [this student].
  // Returns the server's reply, or null when nothing was saved (the reason is shown in an alert).
  async function save(ids) {
    let toSave = ids;
    if (!toSave) {
      toSave = dirty;
    }

    // Step 1: check every row first; stop at the first problem.
    for (const id of toSave) {
      const problem = checkEntry(entries[id], questions, outOf);
      if (problem) {
        showAlert('Check the marks', problem);
        return null;
      }
    }

    // Step 2: build one row per student and send them.
    document.activeElement?.blur(); // Lab 5: the mark keyboard closes on save
    setSaving(true);
    try {
      const marks = [];
      for (const id of toSave) {
        marks.push(markRow(id, entries[id], questions, outOf));
      }
      const res = await saveMarks({
        subComponentId: subComponentId,
        outOf: outOf,
        marks: marks,
      });
      // Step 3: the saved students are no longer "changed".
      setDirty(prev => prev.filter(id => !toSave.includes(id)));
      return res || {};
    } catch (e) {
      showAlert('Could not save', e.message);
      return null;
    } finally {
      setSaving(false);
    }
  }

  return {
    data: api.data,
    loading: api.loading,
    error: api.error,
    refreshing: api.refreshing,
    reload: api.reload,
    sub: sub,
    questions: questions,
    students: students,
    outOf: outOf,
    entries: entries,
    dirty: dirty,
    edit: edit,
    save: save,
    saving: saving,
  };
}
