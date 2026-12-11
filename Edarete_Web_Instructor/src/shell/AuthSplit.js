// Signing in on a desktop window: the brand panel beside the form.
import React from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import logoPng from '../assets/logo.png';
import { brandGradient, dawnBand } from '../theme';

export default function AuthSplit({ children }) {
  return (
    <Stack direction="row" style={{ flex: '1 1 0%' }}>
      <Stack
        style={{
          flex: '1 1 0%',
          justifyContent: 'space-between',
          padding: '48px 56px',
          backgroundColor: dawnBand[0],
          backgroundImage: brandGradient,
        }}
      >
        <Box
          component="img"
          src={logoPng}
          alt=""
          sx={{ width: 72, height: 64, borderRadius: '14px', bgcolor: '#FFFFFF', p: '6px', objectFit: 'contain' }}
        />
        <Stack>
          <Typography
            style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1, color: '#FFFFFF', maxWidth: 520, lineHeight: '46px' }}
          >
            Mark work, follow CLO attainment and publish grades.
          </Typography>
          <Typography
            style={{ fontSize: 16, lineHeight: '24px', color: 'rgba(255,255,255,0.82)', maxWidth: 460, marginTop: 14 }}
          >
            Every course you teach, in one place. Sign in with your university email and we will
            send you a one-time code.
          </Typography>
        </Stack>
        <Typography style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
          Edarete, Educational Excellence Software
        </Typography>
      </Stack>
      <Stack style={{ width: 480 }}>{children}</Stack>
    </Stack>
  );
}
