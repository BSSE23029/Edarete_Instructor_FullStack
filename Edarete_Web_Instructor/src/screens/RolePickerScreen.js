import React from 'react';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import { useDispatch, useSelector } from 'react-redux';
import Text from '../components/Text';
import Icon from '../components/Icon';
import { Button } from '../components/Controls';
import { Item, List } from '../components/List';
import { IconTile } from '../components/Tags';
import { appRoles, logout, selectRole } from '../store';
import { plural } from '../logic/shared/numbers';
import { roleIcon, roleLabel } from '../logic/shared/labels';
import { SPACING, TYPE, useTheme } from '../theme';
import { useNavigate } from 'react-router-dom';
import { useGoBack } from '../hooks/ui/navigation';
import { paths } from '../routes';
import { focusRing, quietScrollbar } from '../components/style';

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

export default function RolePickerScreen() {
  const navigate = useNavigate();
  const goBack = useGoBack();
  const { colors } = useTheme();
  const dispatch = useDispatch();
  const roles = useSelector(state => state.auth.roles);
  const currentRole = useSelector(state => state.auth.role);
  const choices = appRoles(roles);

  // Opened from Profile = a role is already chosen, so there is somewhere to go back to.
  const fromProfile = Boolean(currentRole);

  let currentId = null;
  if (currentRole) {
    currentId = currentRole.user_role_designation_department_id;
  }

  // choose(role): role is the pressed row (one entry of appRoles(roles))
  function choose(role) {
    dispatch(selectRole(role));
    if (!fromProfile) {
      return;
    }
    // another role is another app: start it at Home
    if (role.user_role_designation_department_id === currentId) {
      goBack();
    } else {
      navigate(paths.tab('home'), { replace: true });
    }
  }

  let summary =
    'This account has no teaching role. Students and other roles use the web.';
  if (choices.length > 0) {
    summary = `This account has ${plural(choices.length, 'role')}.`;
  }

  return (
    <Stack style={{ ...styles.fill, backgroundColor: colors.page }} data-testid="role-picker">
      <Stack style={SCROLL}>
        <Stack style={styles.body}>
        {fromProfile ? (
          <IconButton
            onClick={goBack}
            data-testid="role-back"
            aria-label="Back"
            sx={{ p: 0, borderRadius: 0, alignSelf: 'flex-start', ...focusRing }}
          >
            <Icon name="chevron-back" size={22} color={colors.inkMute} />
          </IconButton>
        ) : null}
        <Stack>
          <Text style={[styles.title, { color: colors.ink }]}>Continue as</Text>
          <Text style={[styles.sub, { color: colors.inkMute }]}>{summary}</Text>
        </Stack>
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
        </Stack>
      </Stack>
    </Stack>
  );
}

const SCROLL = { flex: '1 1 0%', minHeight: 0, overflowX: 'hidden', overflowY: 'auto', ...quietScrollbar };

const styles = {
  fill: { flex: 1 },
  body: {
    paddingInline: SPACING.gutter,
    paddingTop: 28,
    paddingBottom: SPACING.xl,
    gap: SPACING.lg,
  },
  title: TYPE.hero,
  sub: TYPE.sub,
};
