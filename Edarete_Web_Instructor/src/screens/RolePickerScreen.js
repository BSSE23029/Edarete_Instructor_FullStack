import React from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from '../native';
import { SafeAreaView } from '../native/safe-area';
import { useDispatch, useSelector } from 'react-redux';
import Text from '../components/Text';
import Icon from '../components/Icon';
import { Button } from '../components/Controls';
import { Item, List } from '../components/List';
import { IconTile } from '../components/Tags';
import { appRoles, logout, selectRole } from '../store';
import { plural, roleIcon, roleLabel } from '../logic/format';
import { SPACING, TYPE, useTheme } from '../theme';

// "Continue as" (S4): an account with more than one teaching role picks one here.
// (With only one role, it is picked automatically.) Each role is a URDD, and every
// request to the server says which one is acting.
//
// This screen is used for two routes in App.js:
//   'ChooseRole' - signed in but no role chosen yet. There is nowhere to go back to.
//   'RolePicker' - opened from Profile ("Switch role"). A back arrow shows, and picking
//                  a role goes back to Profile.

// The role's department and designation, e.g. "Computing, Lecturer".
// Empty parts are skipped; with nothing left the row has no subtitle (null).
function roleSubtitle(role) {
  const parts = [];
  if (role.department_name) {
    parts.push(role.department_name);
  }
  if (role.designation_name) {
    parts.push(role.designation_name);
  }
  if (parts.length === 0) {
    return null;
  }
  return parts.join(', ');
}

export default function RolePickerScreen({ navigation }) {
  const { colors, dark } = useTheme();
  const dispatch = useDispatch();
  const roles = useSelector(state => state.auth.roles);
  const currentRole = useSelector(state => state.auth.role);
  const choices = appRoles(roles);

  // Opened from Profile = there is a screen to go back to.
  // The tests render this screen with no navigation at all, so check it exists first.
  let fromProfile = false;
  if (navigation && navigation.canGoBack) {
    fromProfile = Boolean(navigation.canGoBack());
  }

  let currentId = null;
  if (currentRole) {
    currentId = currentRole.user_role_designation_department_id;
  }

  // choose(role): role is the pressed row (one entry of appRoles(roles))
  function choose(role) {
    dispatch(selectRole(role));
    if (fromProfile) {
      navigation.goBack();
    }
  }

  let summary =
    'This account has no teaching role. Students and other roles use the web.';
  if (choices.length > 0) {
    summary = `This account has ${plural(choices.length, 'role')}.`;
  }

  return (
    <SafeAreaView
      style={[styles.fill, { backgroundColor: colors.page }]}
      testID="role-picker"
    >
      <StatusBar
        barStyle={dark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.page}
      />
      <ScrollView contentContainerStyle={[styles.body, styles.bodyRoles]}>
        {fromProfile ? (
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={10}
            testID="role-back"
          >
            <Icon name="chevron-back" size={22} color={colors.inkMute} />
          </Pressable>
        ) : null}
        <View>
          <Text style={[styles.title, { color: colors.ink }]}>Continue as</Text>
          <Text style={[styles.sub, { color: colors.inkMute }]}>{summary}</Text>
        </View>
        {choices.length > 0 ? (
          <List>
            {choices.map(role => {
              const id = role.user_role_designation_department_id;
              const isCurrent = currentId !== null && currentId === id;
              return (
                <Item
                  key={id}
                  testID={`role-${id}`}
                  left={<IconTile name={roleIcon(role.role_name)} />}
                  title={roleLabel(role.role_name)}
                  subtitle={roleSubtitle(role)}
                  end={
                    isCurrent ? (
                      <Icon name="checkmark" size={18} color={colors.primary} />
                    ) : null
                  }
                  chevron={!isCurrent}
                  onPress={() => choose(role)}
                />
              );
            })}
          </List>
        ) : (
          // No teaching role at all: the only way forward is to sign out.
          <Button
            title="Sign out"
            variant="outline"
            wide
            onPress={() => dispatch(logout())}
            testID="role-sign-out"
          />
        )}
        <Text style={[styles.sub, { color: colors.inkMute }]}>
          You can switch later from Profile, as on the web.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  body: {
    paddingHorizontal: SPACING.gutter,
    paddingTop: 28,
    paddingBottom: SPACING.xl,
    gap: 18,
  },
  bodyRoles: { gap: SPACING.lg },
  title: TYPE.hero,
  sub: TYPE.sub,
});
