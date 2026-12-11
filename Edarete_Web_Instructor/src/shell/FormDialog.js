// The forms (New assessment, component, course staff) as a dialog over the page: from the
// bottom on a phone, centred on a wide window. No tab bar; each form has its own close button.
import React from 'react';
import { Route, Routes } from 'react-router-dom';
import Dialog from '@mui/material/Dialog';
import ComponentFormScreen from '../screens/ComponentFormScreen';
import CourseStaffScreen from '../screens/CourseStaffScreen';
import NewAssessmentScreen from '../screens/NewAssessmentScreen';

export default function FormDialog() {
  return (
    <Dialog
      open
      maxWidth={false}
      // no onClose: only the form closes itself. Sheets and alerts open above it.
      sx={{ '& .MuiDialog-container': { alignItems: { xs: 'flex-end', md: 'center' } } }}
      slotProps={{
        backdrop: { sx: { bgcolor: 'rgba(13,18,34,0.42)' } },
        paper: {
          sx: {
            m: 0,
            width: '100%',
            maxWidth: '720px',
            height: { xs: 'calc(100% - 24px)', md: 'min(calc(100% - 64px), 900px)' },
            maxHeight: 'none',
            borderRadius: { xs: '16px 16px 0 0', md: '16px' },
            bgcolor: 'background.default',
            overflow: 'hidden',
          },
        },
      }}
    >
      <Routes>
        <Route path="course/:courseId/new-assessment" element={<NewAssessmentScreen />} />
        <Route path="course/:courseId/component" element={<ComponentFormScreen />} />
        <Route path="course/:courseId/staff" element={<CourseStaffScreen />} />
      </Routes>
    </Dialog>
  );
}
