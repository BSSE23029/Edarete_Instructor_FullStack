// Alerts, drawn as an MUI Dialog:
//   showAlert(title, message?, buttons?)  buttons: [{ text, style: 'cancel'|'destructive', onPress }]
// <AlertHost /> is mounted once, inside MuiRoot (App.js).
import React, { useSyncExternalStore } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

let dialogs = [];
const watchers = new Set();
const publish = () => watchers.forEach(cb => cb());
const subscribe = cb => {
  watchers.add(cb);
  return () => watchers.delete(cb);
};

export function showAlert(title, message, buttons) {
  const list = buttons && buttons.length ? buttons : [{ text: 'OK' }];
  dialogs = [...dialogs, { title, message, buttons: list }];
  publish();
}

function close(dialog, button) {
  dialogs = dialogs.filter(d => d !== dialog);
  publish();
  if (button && button.onPress) button.onPress();
}

const COLOR = { cancel: 'text.secondary', destructive: 'error.main' };

export function AlertHost() {
  const list = useSyncExternalStore(subscribe, () => dialogs);
  const top = list[list.length - 1];
  if (!top) return null;
  return (
    <Dialog
      open
      onClose={() => close(top, top.buttons.find(b => b.style === 'cancel'))}
      sx={{ zIndex: 5000 }}
      slotProps={{
        backdrop: { sx: { bgcolor: 'rgba(0,0,0,0.4)' } },
        paper: {
          role: 'alertdialog',
          'data-testid': 'alert',
          sx: { m: '24px', width: 'calc(100% - 48px)', maxWidth: 380 },
        },
      }}
    >
      <DialogTitle sx={{ fontSize: 17, fontWeight: 600, px: '20px', pt: '20px', pb: '6px' }}>{top.title}</DialogTitle>
      {top.message ? (
        <DialogContent sx={{ px: '20px', pb: 0 }}>
          <DialogContentText sx={{ fontSize: 14, lineHeight: '20px', whiteSpace: 'pre-wrap' }}>
            {top.message}
          </DialogContentText>
        </DialogContent>
      ) : null}
      <DialogActions sx={{ px: '20px', pt: '14px', pb: '12px' }}>
        {top.buttons.map((b, i) => (
          <Button
            key={i}
            variant="text"
            autoFocus={i === top.buttons.length - 1}
            data-testid={`alert-${String(b.text || 'OK').toLowerCase().replace(/\s+/g, '-')}`}
            onClick={() => close(top, b)}
            sx={{ color: COLOR[b.style] || 'primary.main' }}
          >
            {b.text || 'OK'}
          </Button>
        ))}
      </DialogActions>
    </Dialog>
  );
}
