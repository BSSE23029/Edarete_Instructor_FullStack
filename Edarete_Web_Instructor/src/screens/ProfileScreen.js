import React, { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import AsyncStorage from '../native/async-storage';
import { useDispatch, useSelector } from 'react-redux';
import Screen, { Band } from '../components/Screen';
import { Item, List, Section } from '../components/List';
import { BottomSheet, OptionRow } from '../components/Controls';
import { IconTile } from '../components/Tags';
import { openWeb } from '../api/client';
import { appRoles, logout } from '../store';
import { useTheme } from '../theme';
import { fullName, roleIcon, roleLabel } from '../logic/format';

// Profile (route 'MeMain', the "Me" tab): the brand band with my name, my role
// (and "Switch role"), notification switches, appearance, the web, and sign out.

// The notification switches are saved on this phone only (there is no push server yet).
//   NOTIFY_STORAGE_KEY - the AsyncStorage key they are saved under
//   NOTIFY_ROWS        - one switch each: key (its id), title, on (its default)
const NOTIFY_STORAGE_KEY = 'notifyPrefs';
const NOTIFY_ROWS = [
  { key: 'deadlines', title: 'Deadlines closing', on: false },
];

// The Appearance sheet's choices; key is what chooseMode gets.
const MODES = [
  { key: 'system', label: 'System', sub: 'Follow the phone' },
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
];

// A role's id (its URDD), or undefined when there is no role.
function roleId(role) {
  if (!role) {
    return undefined;
  }
  return role.user_role_designation_department_id;
}

// The default switch values, e.g. { deadlines: false }.
function defaultPrefs() {
  const prefs = {};
  for (const row of NOTIFY_ROWS) {
    prefs[row.key] = row.on;
  }
  return prefs;
}

// The label of the current appearance mode, e.g. "System".
function modeLabel(mode) {
  const found = MODES.find(m => m.key === mode);
  if (!found) {
    return undefined;
  }
  return found.label;
}

// "Lecturer, Computing": the role's designation and department, skipping empty parts.
function roleLine(role) {
  if (!role) {
    return '';
  }
  const parts = [];
  if (role.designation_name) {
    parts.push(role.designation_name);
  }
  if (role.department_name) {
    parts.push(role.department_name);
  }
  return parts.join(', ');
}

// useNotify: the notification switches, kept after a restart (AsyncStorage).
// Returns { prefs, setPref }:
//   prefs              { deadlines: true, ... }
//   setPref(key, on)   change one switch and save them all
function useNotify() {
  const [prefs, setPrefs] = useState(defaultPrefs());

  // Read the saved switches once when the screen opens.
  // A missing or broken saved value keeps the defaults.
  useEffect(() => {
    AsyncStorage.getItem(NOTIFY_STORAGE_KEY)
      .then(text => {
        if (!text) {
          return;
        }
        const saved = JSON.parse(text);
        setPrefs(prev => {
          // a copy of the current switches, with the saved values written over them
          return Object.assign({}, prev, saved);
        });
      })
      .catch(() => {});
  }, []);

  function setPref(key, on) {
    setPrefs(prev => {
      const next = Object.assign({}, prev); // a copy: state must not be changed in place
      next[key] = on;
      AsyncStorage.setItem(NOTIFY_STORAGE_KEY, JSON.stringify(next)).catch(
        () => {},
      );
      return next;
    });
  }

  return { prefs: prefs, setPref: setPref };
}

export default function ProfileScreen({ navigation }) {
  const { colors, mode, chooseMode } = useTheme();
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);
  const role = useSelector(state => state.auth.role);
  const roles = useSelector(state => state.auth.roles);
  const notify = useNotify();
  const [showAppearance, setShowAppearance] = useState(false);

  let email = '';
  if (user && user.email) {
    email = user.email;
  }
  const name = fullName(user, email);

  let roleName;
  let departmentName;
  if (role) {
    roleName = role.role_name;
    departmentName = role.department_name;
  }

  // My other roles, for the "Switch role" subtitle.
  const otherRoles = appRoles(roles).filter(r => roleId(r) !== roleId(role));
  let switchRoleSubtitle = 'No other role on this account';
  if (otherRoles.length > 0) {
    switchRoleSubtitle = otherRoles.map(r => roleLabel(r.role_name)).join(', ');
  }

  // The big avatar is centred above the name.
  const header = (
    <Band
      center
      avatar={name}
      avatarSize="lg"
      title={name}
      subtitle={roleLine(role)}
    />
  );

  return (
    <Screen header={header} testID="profile-screen">
      <Section title="Role" />
      <List>
        <Item
          left={<IconTile name={roleIcon(roleName)} />}
          title={roleLabel(roleName)}
          subtitle={departmentName}
          end={<Icon name="checkmark" size={18} color={colors.primary} />}
        />
        <Item
          testID="switch-role"
          chevron
          onPress={() => navigation.navigate('RolePicker')}
          left={<IconTile name="swap-horizontal-outline" tone="plain" />}
          title="Switch role"
          subtitle={switchRoleSubtitle}
        />
      </List>

      <Section title="Notifications" />
      <List>
        {NOTIFY_ROWS.map(row => (
          <Item
            key={row.key}
            testID={`notify-${row.key}`}
            title={row.title}
            toggle={{
              value: notify.prefs[row.key],
              onChange: value => notify.setPref(row.key, value),
            }}
          />
        ))}
      </List>

      <List>
        <Item
          testID="appearance"
          onPress={() => setShowAppearance(true)}
          left={<IconTile name="contrast-outline" tone="plain" />}
          title="Appearance"
          end={modeLabel(mode)}
        />
        <Item
          testID="open-web"
          onPress={() => openWeb()}
          left={<IconTile name="desktop-outline" tone="plain" />}
          chevron={false}
          title="Open on the web"
          subtitle="Rubrics, Run, paper design"
          end={<Icon name="open-outline" size={16} color={colors.inkMute} />}
        />
        <Item
          testID="sign-out"
          onPress={() => dispatch(logout())}
          left={
            <IconTile
              name="log-out-outline"
              tone="plain"
              color={colors.error}
            />
          }
          chevron={false}
          title="Sign out"
          titleColor={colors.error}
        />
      </List>

      <BottomSheet
        visible={showAppearance}
        onClose={() => setShowAppearance(false)}
        title="Appearance"
      >
        {MODES.map(m => (
          <OptionRow
            key={m.key}
            title={m.label}
            sub={m.sub}
            selected={mode === m.key}
            testID={`theme-${m.key}`}
            onPress={() => {
              chooseMode(m.key);
              setShowAppearance(false);
            }}
          />
        ))}
      </BottomSheet>
    </Screen>
  );
}
