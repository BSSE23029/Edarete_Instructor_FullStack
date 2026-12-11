import React, { useState } from 'react';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Icon from '../components/Icon';
import Screen, { StateView, TopBar } from '../components/Screen';
import { Card, Item, List, Section } from '../components/List';
import { Button, Field, Segmented, TextField } from '../components/Controls';
import { Avatar, Txt } from '../components/Tags';
import { useApi } from '../hooks';
import { useCourse } from '../hooks/data/useCourses';
import { PATHS } from '../api/client';
import { callApi } from '../store';
import { useTheme } from '../theme';
import { roleLabel } from '../logic/shared/labels';
import isEmail from 'validator/lib/isEmail';
import { useParams } from 'react-router-dom';
import { useGoBack } from '../hooks/ui/navigation';
import { showAlert } from '../ui/alert';
import { focusRing, tap } from '../components/style';
import Tappable from './Tappable';

// H2 Appoint course staff (route 'CourseStaff', a modal): a TA or lab engineer for THIS course
// only, with the grants they get. GET/POST/PUT /course/staff.
// The server only lets me give what I hold myself, so a switch whose permissions I cannot
// grant is disabled.
//
// route.params
//   courseId   the course to appoint staff in (sent by the instructor's course actions sheet)

// GRANTS: each switch and the permission names it stands for (CONTRACTS_FORMS.md)
//   key     the switch's id (testID grant-<key>, and what START lists)
//   title   the row text;  sub  an optional fixed subtitle
//   short   the word in a staff row's summary ("TA: marking, assessments")
//   perms   the permission names the switch grants
// Adding an entry adds a switch; it can only be turned on when I may grant all its perms.
const GRANTS = [
  {
    key: 'mark',
    title: 'Mark work',
    sub: 'Enter and change marks',
    short: 'marking',
    perms: ['add_subcomponentmarks', 'update_subcomponentmarks'],
  },
  {
    key: 'assess',
    title: 'Create and edit assessments',
    short: 'assessments',
    perms: ['add_subcomponents', 'update_subcomponents'],
  },
  // Placeholder: releasing marks is not built yet. With no permissions this switch is always
  // disabled and shows "Not available yet".
  { key: 'release', title: 'Release marks', perms: [] },
];
// START: the switches on for a new appointment (and after a reset)
const START = ['mark'];
// the search needs this many letters before it shows matches, and shows at most MAX_MATCHES
const MIN_SEARCH = 2;
const MAX_MATCHES = 5;

// The permission names a current staff member holds.
function heldPermissionNames(staffMember) {
  const names = [];
  for (const p of staffMember.permissions || []) {
    names.push(p.permissionName);
  }
  return names;
}

// True when a GRANTS entry has permissions and the staff member holds at least one of them.
function holdsGrant(grant, held) {
  for (const p of grant.perms) {
    if (held.includes(p)) {
      return true;
    }
  }
  return false;
}

// "TA: marking, assessments" for a current staff member (not the instructor).
function grantSummary(staffMember) {
  const held = heldPermissionNames(staffMember);
  const words = [];
  for (const g of GRANTS) {
    if (g.short && holdsGrant(g, held)) {
      words.push(g.short);
    }
  }
  if (words.length) {
    return `${staffMember.role}: ${words.join(', ')}`;
  }
  return staffMember.role;
}

// The line under a grant switch: its fixed subtitle, or why it is off, or nothing.
function grantSubtitle(grant, allowed) {
  if (grant.sub) {
    return grant.sub;
  }
  if (!grant.perms.length) {
    return 'Not available yet';
  }
  if (allowed) {
    return null;
  }
  return 'You do not hold this';
}

// The help line under the Person search: who was found, or that a new account will be made.
//   found    the picked candidate, or undefined;  newEmail  the new person's email, or null
function personLine(found, newEmail) {
  if (found) {
    let line = `Found: ${found.name}`;
    if (found.roles && found.roles.length) {
      const roleNames = [];
      for (const r of found.roles) {
        roleNames.push(r.role);
      }
      line = `${line}, also ${roleNames.join(', ')}`;
    }
    if (found.enrolledInThisCourse) {
      line = `${line}, enrolled as a student in this course`;
    }
    return line;
  }
  if (newEmail) {
    return `New to Edarete: ${newEmail} will get an account.`;
  }
  return null;
}

export default function CourseStaffScreen() {
  const courseId = Number(useParams().courseId);
  const goBack = useGoBack();
  const { colors } = useTheme();
  const { code } = useCourse(courseId);
  const load = useApi(PATHS.staff, { courseId: courseId });
  const data = load.data; // null while loading
  const reload = load.reload;
  const [query, setQuery] = useState('');
  const [person, setPerson] = useState(null); // { userId } or { newUser: { email } }
  const [names, setNames] = useState({ first: '', last: '' }); // a new person's names
  const [role, setRole] = useState(null);
  const [grants, setGrants] = useState(START); // the GRANTS keys switched on
  const [editing, setEditing] = useState(null); // the staff row whose grants are being changed
  const [busy, setBusy] = useState(false);

  let candidates = [];
  let roles = [];
  let staff = [];
  // permission name -> id, for only what I may hand out
  const grantable = new Map();
  if (data) {
    candidates = data.candidates || [];
    roles = data.appointableRoles || [];
    staff = data.staff || [];
    for (const p of data.grantablePermissions || []) {
      grantable.set(p.permissionName, p.permissionId);
    }
  }
  const chosenRole = role || roles[0];

  // True when g (a GRANTS entry) has permissions and I may grant every one of them.
  function canGive(g) {
    if (g.perms.length === 0) {
      return false;
    }
    for (const p of g.perms) {
      if (!grantable.has(p)) {
        return false;
      }
    }
    return true;
  }

  // the picked person: an existing user, or a new one by email
  let pickedUserId = null;
  let isNewUser = false;
  let newEmail = null;
  if (person && person.userId) {
    pickedUserId = person.userId;
  }
  if (person && person.newUser) {
    isNewUser = true;
    newEmail = person.newUser.email;
  }

  // search matches by name or email
  const search = query.trim().toLowerCase();
  const matches = [];
  if (search.length >= MIN_SEARCH) {
    for (const c of candidates) {
      if (matches.length < MAX_MATCHES) {
        if (`${c.name} ${c.email}`.toLowerCase().includes(search)) {
          matches.push(c);
        }
      }
    }
  }
  let found;
  if (pickedUserId) {
    found = candidates.find(c => c.userId === pickedUserId);
  }
  const liveLine = personLine(found, newEmail);

  // the permission ids of the switches that are on (and that I may give)
  const permissionIds = [];
  for (const g of GRANTS) {
    if (grants.includes(g.key) && canGive(g)) {
      for (const p of g.perms) {
        permissionIds.push(grantable.get(p));
      }
    }
  }

  // Appoint / Save grants is enabled only when everything needed is there.
  let ready = true;
  if (!data || !data.mayDelegate) ready = false; // I may not appoint here
  if (!editing && !person) ready = false; // nobody picked
  if (!chosenRole) ready = false;
  if (permissionIds.length === 0) ready = false; // nothing granted
  if (isNewUser && !(names.first.trim() && names.last.trim())) ready = false;

  // Switches one grant on or off; key is a GRANTS key.
  function setGrantOn(key, on) {
    setGrants(current => {
      if (on) {
        return current.concat([key]);
      }
      return current.filter(k => k !== key);
    });
  }

  // Clears the form back to a new appointment.
  function reset() {
    setQuery('');
    setPerson(null);
    setEditing(null);
    setRole(null);
    setNames({ first: '', last: '' });
    setGrants(START);
  }

  // Starts changing a current staff member's grants (their pencil).
  function edit(staffMember) {
    const held = heldPermissionNames(staffMember);
    const on = [];
    for (const g of GRANTS) {
      if (g.perms.length && holdsGrant(g, held)) {
        on.push(g.key);
      }
    }
    setEditing(staffMember);
    setPerson(null);
    setRole(staffMember.role);
    setGrants(on);
  }

  // Saves: PUT for changed grants, POST for a new appointment.
  async function save() {
    setBusy(true);
    try {
      // who: the staff member being edited, a new user, or an existing user
      const body = { courseId: Number(courseId) };
      if (editing) {
        body.userId = editing.userId;
      } else if (person.newUser) {
        body.newUser = {
          email: person.newUser.email,
          first_name: names.first.trim(),
          last_name: names.last.trim(),
        };
      } else {
        body.userId = person.userId;
      }
      body.role = chosenRole;
      body.departmentId = null;
      body.groupIds = [];
      body.permissionIds = permissionIds;

      if (editing) {
        await callApi({
          path: PATHS.staff,
          method: 'PUT',
          query: { id: editing.urdd },
          body: body,
        });
        showAlert(
          'Grants updated',
          `${editing.name} now has the grants you picked.`,
        );
      } else {
        // the person's name, or the new person's email
        let who;
        if (found && found.name) {
          who = found.name;
        } else if (isNewUser) {
          who = newEmail;
        }
        await callApi({ path: PATHS.staff, method: 'POST', body: body });
        showAlert(
          'Appointed',
          `${who} is now ${roleLabel(chosenRole)} in ${code}.`,
        );
      }
      reset();
      reload();
    } catch (e) {
      showAlert(editing ? 'Not updated' : 'Not appointed', e.message);
    } finally {
      setBusy(false);
    }
  }

  // The form, once the staff data has loaded.
  let content = null;
  if (data) {
    // the Person field: who is being edited, or the search for someone to appoint
    let personField;
    if (editing) {
      personField = (
        <Field label="Person">
          <Item
            card
            left={<Avatar name={editing.name} />}
            title={editing.name}
            subtitle="Changing grants"
            end={
              <Tappable onPress={reset} testID="cancel-edit">
                <Txt color={colors.primary}>Cancel</Txt>
              </Tappable>
            }
          />
        </Field>
      );
    } else {
      const typedEmail = query.trim();
      personField = (
        <Field label="Person" required live={liveLine}>
          <TextField
            search
            placeholder="Search by name or email"
            value={query}
            autoCapitalize="none"
            keyboardType="email-address"
            testID="staff-search"
            onChangeText={text => {
              setQuery(text);
              setPerson(null);
            }}
          />
          {!person && matches.length ? (
            <List>
              {matches.map(c => (
                <Item
                  key={c.userId}
                  left={<Avatar name={c.name} size="sm" />}
                  title={c.name}
                  chevron={false}
                  subtitle={c.email}
                  onPress={() => {
                    setPerson({ userId: c.userId });
                    setQuery(c.email);
                  }}
                  testID={`candidate-${c.userId}`}
                />
              ))}
            </List>
          ) : null}
          {!person && !matches.length && isEmail(typedEmail) ? (
            <Button
              variant="outline"
              icon="person-add-outline"
              title={`Appoint ${typedEmail}`}
              testID="appoint-new"
              onPress={() => setPerson({ newUser: { email: typedEmail } })}
            />
          ) : null}
          {isNewUser ? (
            <Stack direction="row" style={styles.row2}>
              <TextField
                style={styles.flex}
                placeholder="First name"
                value={names.first}
                onChangeText={text =>
                  setNames(current => ({ first: text, last: current.last }))
                }
                testID="new-first"
              />
              <TextField
                style={styles.flex}
                placeholder="Last name"
                value={names.last}
                onChangeText={text =>
                  setNames(current => ({ first: current.first, last: text }))
                }
                testID="new-last"
              />
            </Stack>
          ) : null}
        </Field>
      );
    }

    const roleOptions = roles.map(r => ({ key: r, label: roleLabel(r) }));

    content = (
      <>
        {!data.mayDelegate ? (
          <Card>
            <Txt color={colors.warning}>
              {data.mayDelegateReason ||
                'You cannot appoint staff in this course.'}
            </Txt>
          </Card>
        ) : null}

        {personField}

        {roles.length ? (
          <Field label="Role" required>
            <Segmented
              options={roleOptions}
              value={chosenRole}
              onChange={setRole}
              testID="staff-role"
            />
          </Field>
        ) : null}

        <Section title="What they can do" note="in this course only" />
        <List>
          {GRANTS.map(g => {
            const allowed = canGive(g);
            return (
              <Item
                key={g.key}
                testID={`grant-${g.key}`}
                title={g.title}
                subtitle={grantSubtitle(g, allowed)}
                toggle={{
                  value: allowed && grants.includes(g.key),
                  onChange: on => setGrantOn(g.key, on),
                  disabled: !allowed,
                }}
              />
            );
          })}
        </List>
        <Txt variant="live" style={styles.under}>
          You can only give what you hold yourself.
        </Txt>

        <Section title="Current staff" />
        {staff.length ? (
          <List>
            {staff.map(s => (
              <Item
                key={s.urdd}
                testID={`staff-${s.urdd}`}
                left={<Avatar name={s.name} />}
                title={s.name}
                subtitle={s.role === 'Instructor' ? s.role : grantSummary(s)}
                end={
                  s.role !== 'Instructor' && data.mayDelegate ? (
                    <IconButton
                      onClick={tap(() => edit(s))}
                      data-testid={`edit-${s.urdd}`}
                      aria-label={`Edit ${s.name}`}
                      sx={{ p: 0, borderRadius: 0, ...focusRing }}
                    >
                      <Icon
                        name="pencil-outline"
                        size={18}
                        color={colors.inkMute}
                      />
                    </IconButton>
                  ) : null
                }
              />
            ))}
          </List>
        ) : (
          <StateView empty card emptyText="No staff appointed yet." />
        )}

        <Button
          wide
          title={editing ? 'Save grants' : 'Appoint'}
          onPress={save}
          loading={busy}
          disabled={!ready}
          testID="appoint"
        />
      </>
    );
  }

  return (
    <Screen
      header={
        <TopBar
          title="Appoint course staff"
          subtitle={code}
          onClose={goBack}
        />
      }
      edges={['top', 'bottom']}
      load={load}
      testID="course-staff"
    >
      {content}
    </Screen>
  );
}

const styles = {
  row2: { gap: 8 },
  flex: { flex: 1 },
  under: { marginTop: -8 }, // a .live line 6 under the list
};
