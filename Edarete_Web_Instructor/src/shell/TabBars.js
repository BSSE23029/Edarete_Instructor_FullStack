// The five tabs: a bottom bar on a phone, a sidebar in the brand's Midnight on a wide window.
import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import ListItemButton from '@mui/material/ListItemButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Icon from '../components/Icon'; // Lucide icons, looked up by Ionicons-style names
import logoPng from '../assets/logo.png';
import { paths } from '../routes';
import { dawnBand, useTheme } from '../theme';

const ITEMS = [
  { tab: 'home', id: 'Home', label: 'Home', icon: 'home-outline' },
  { tab: 'courses', id: 'Courses', label: 'Courses', icon: 'library-outline' },
  { tab: 'mark', id: 'MarkTab', label: 'Mark', icon: 'checkbox-outline' },
  { tab: 'students', id: 'Students', label: 'Students', icon: 'people-outline' },
  { tab: 'me', id: 'Me', label: 'Profile', icon: 'person-outline' },
];

export function BottomBar({ tab, onTab }) {
  const { colors } = useTheme();
  return (
    <BottomNavigation
      component="nav"
      showLabels
      value={tab}
      sx={{
        height: '62px',
        flexShrink: 0,
        borderTop: 1,
        borderColor: 'divider',
        p: '6px 4px 8px',
      }}
    >
      {ITEMS.map(item => {
        const on = item.tab === tab;
        const color = on ? colors.primary : colors.faint;
        return (
          <BottomNavigationAction
            key={item.tab}
            value={item.tab}
            data-testid={`tab-${item.id}`}
            aria-current={on ? 'page' : undefined}
            label={item.label}
            icon={<Icon name={item.icon} size={22} color={color} weight={on ? 'fill' : 'regular'} />}
            onClick={() => onTab(item.tab)}
            sx={{
              minWidth: 0,
              p: 0,
              gap: '3px',
              borderRadius: '8px',
              color,
              '&.Mui-selected': { color },
              '& .MuiBottomNavigationAction-label, & .MuiBottomNavigationAction-label.Mui-selected': {
                fontSize: 10.5,
                fontWeight: 500,
              },
              '&.Mui-focusVisible': { boxShadow: '0 0 0 2px #5aaadc' },
            }}
          />
        );
      })}
    </BottomNavigation>
  );
}

// the signed-in person at the foot of the sidebar (opens Profile)
function SidebarUser() {
  const navigate = useNavigate();
  const user = useSelector(state => state.auth.user) || {};
  const name = `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email || '';
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('');
  return (
    <ListItemButton
      onClick={() => navigate(paths.tab('me'))}
      data-testid="sidebar-user"
      sx={{
        flexGrow: 0,
        gap: '10px',
        p: '10px',
        borderRadius: '10px',
        border: '1px solid rgba(255,255,255,0.12)',
        '&:hover': { bgcolor: 'rgba(255,255,255,0.06)' },
        '&.Mui-focusVisible': { boxShadow: '0 0 0 2px #5aaadc' },
      }}
    >
      <Box
        sx={{
          width: 34,
          height: 34,
          flexShrink: 0,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: dawnBand[3],
          color: dawnBand[0],
          fontSize: 13,
          fontWeight: 700,
        }}
      >
        {initials}
      </Box>
      <Stack style={{ flex: 1 }}>
        <Typography noWrap style={{ fontSize: 13.5, fontWeight: 600, color: '#FFFFFF' }}>
          {name}
        </Typography>
        <Typography noWrap style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
          {user.email}
        </Typography>
      </Stack>
    </ListItemButton>
  );
}

export function Sidebar({ tab, onTab }) {
  return (
    <Drawer
      variant="permanent"
      sx={{ width: 248, flexShrink: 0, display: 'flex' }}
      slotProps={{
        paper: {
          component: 'nav',
          sx: {
            position: 'relative',
            zIndex: 'auto',
            width: 248,
            p: '20px 14px 16px',
            gap: '2px',
            bgcolor: dawnBand[0],
            borderColor: dawnBand[0],
          },
        },
      }}
    >
      <Stack direction="row" style={{ alignItems: 'center', gap: 10, padding: '0 8px 18px' }}>
        <Box
          component="img"
          src={logoPng}
          alt=""
          sx={{ width: 40, height: 36, borderRadius: '8px', bgcolor: '#FFFFFF', p: '2px', objectFit: 'contain' }}
        />
        <Stack>
          <Typography style={{ fontSize: 16, fontWeight: 700, color: '#FFFFFF' }}>Edarete</Typography>
          <Typography style={{ fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.6)' }}>
            Instructor
          </Typography>
        </Stack>
      </Stack>
      {ITEMS.map(item => {
        const on = item.tab === tab;
        const color = on ? '#FFFFFF' : 'rgba(255,255,255,0.68)';
        const background = on ? 'rgba(255,255,255,0.10)' : 'transparent';
        return (
          <ListItemButton
            key={item.tab}
            data-testid={`tab-${item.id}`}
            aria-current={on ? 'page' : undefined}
            onClick={() => onTab(item.tab)}
            sx={{
              flexGrow: 0,
              gap: '12px',
              p: '10px 12px',
              borderRadius: '8px',
              color,
              bgcolor: background,
              '&:hover': { bgcolor: on ? background : 'rgba(255,255,255,0.06)' },
              '&.Mui-focusVisible': { bgcolor: background, boxShadow: '0 0 0 2px #5aaadc' },
              ...(on && {
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  left: '-14px',
                  top: '8px',
                  bottom: '8px',
                  width: '3px',
                  borderRadius: '0 3px 3px 0',
                  background: dawnBand[3],
                },
              }),
            }}
          >
            <Icon name={item.icon} size={22} color={color} weight={on ? 'fill' : 'regular'} />
            <Typography component="span" style={{ fontSize: 14, fontWeight: on ? 600 : 500 }}>
              {item.label}
            </Typography>
          </ListItemButton>
        );
      })}
      <Box sx={{ mt: 'auto', pt: '14px' }}>
        <SidebarUser />
      </Box>
    </Drawer>
  );
}
