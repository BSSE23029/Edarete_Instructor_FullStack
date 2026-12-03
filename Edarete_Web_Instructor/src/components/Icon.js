import React from 'react';
// One import per icon file: importing 'lucide-react-native' itself would pull every Lucide icon
// (about 1600) into the app.
import ArrowLeftRight from 'lucide-react/icons/arrow-left-right';
import BookOpen from 'lucide-react/icons/book-open';
import Briefcase from 'lucide-react/icons/briefcase';
import Calendar from 'lucide-react/icons/calendar';
import Check from 'lucide-react/icons/check';
import CheckCheck from 'lucide-react/icons/check-check';
import ChevronDown from 'lucide-react/icons/chevron-down';
import ChevronLeft from 'lucide-react/icons/chevron-left';
import ChevronRight from 'lucide-react/icons/chevron-right';
import Circle from 'lucide-react/icons/circle';
import CircleAlert from 'lucide-react/icons/circle-alert';
import CircleCheck from 'lucide-react/icons/circle-check';
import CircleQuestionMark from 'lucide-react/icons/circle-question-mark';
import CloudOff from 'lucide-react/icons/cloud-off';
import CloudUpload from 'lucide-react/icons/cloud-upload';
import Code from 'lucide-react/icons/code';
import Contrast from 'lucide-react/icons/contrast';
import EllipsisVertical from 'lucide-react/icons/ellipsis-vertical';
import ExternalLink from 'lucide-react/icons/external-link';
import Eye from 'lucide-react/icons/eye';
import File from 'lucide-react/icons/file';
import FileText from 'lucide-react/icons/file-text';
import FlaskConical from 'lucide-react/icons/flask-conical';
import House from 'lucide-react/icons/house';
import Inbox from 'lucide-react/icons/inbox';
import Info from 'lucide-react/icons/info';
import LayoutGrid from 'lucide-react/icons/layout-grid';
import LibraryBig from 'lucide-react/icons/library-big';
import Lock from 'lucide-react/icons/lock';
import LogOut from 'lucide-react/icons/log-out';
import Mic from 'lucide-react/icons/mic';
import Monitor from 'lucide-react/icons/monitor';
import Newspaper from 'lucide-react/icons/newspaper';
import Pencil from 'lucide-react/icons/pencil';
import Plus from 'lucide-react/icons/plus';
import Presentation from 'lucide-react/icons/presentation';
import Search from 'lucide-react/icons/search';
import Share from 'lucide-react/icons/share';
import SlidersHorizontal from 'lucide-react/icons/sliders-horizontal';
import SquareCheckBig from 'lucide-react/icons/square-check-big';
import User from 'lucide-react/icons/user';
import UserPlus from 'lucide-react/icons/user-plus';
import Users from 'lucide-react/icons/users';
import X from 'lucide-react/icons/x';

// The app's icons come from Lucide (one clean line style). The code asks for icons by short
// names such as 'home-outline' or 'chevron-forward', and this table says which Lucide icon
// to draw for each name. Use it like this:
//   <Icon name="chevron-forward" size={14} color={colors.inkMute} />
// To add a new icon: add one import above and one line here.
const ICONS = {
  add: Plus,
  'alert-circle-outline': CircleAlert,
  book: BookOpen,
  'briefcase-outline': Briefcase,
  'calendar-outline': Calendar,
  'checkbox-outline': SquareCheckBig,
  checkmark: Check,
  'checkmark-circle': CircleCheck,
  'checkmark-done-outline': CheckCheck,
  'chevron-back': ChevronLeft,
  'chevron-down': ChevronDown,
  'chevron-forward': ChevronRight,
  close: X,
  'cloud-offline-outline': CloudOff,
  'cloud-upload-outline': CloudUpload,
  'code-slash-outline': Code,
  'contrast-outline': Contrast,
  'desktop-outline': Monitor,
  'document-outline': File,
  'document-text-outline': FileText,
  'easel-outline': Presentation,
  'ellipse-outline': Circle,
  'ellipsis-vertical': EllipsisVertical,
  'eye-outline': Eye,
  'file-tray-outline': Inbox,
  'flask-outline': FlaskConical,
  'grid-outline': LayoutGrid,
  'help-circle-outline': CircleQuestionMark,
  'home-outline': House,
  'information-circle-outline': Info,
  'library-outline': LibraryBig,
  'lock-closed-outline': Lock,
  'log-out-outline': LogOut,
  'mic-outline': Mic,
  'newspaper-outline': Newspaper,
  'open-outline': ExternalLink,
  'options-outline': SlidersHorizontal,
  'pencil-outline': Pencil,
  'people-outline': Users,
  'person-add-outline': UserPlus,
  'person-outline': User,
  'search-outline': Search,
  'share-outline': Share,
  'swap-horizontal-outline': ArrowLeftRight,
};

// Icon: draws one icon, picked by name.
//   name    a key of ICONS above ('chevron-forward', 'add', 'close'); an unknown name draws a
//           plain circle, so a typo shows up without crashing the screen
//   size    the size in pixels (default 18)
//   color   the icon's colour
//   weight  'regular' (default) | 'fill' (shapes get a light 20% fill, e.g. the selected tab)
export default function Icon({ name, size = 18, color, weight = 'regular' }) {
  // Look the name up in the table; fall back to a circle if it is not there.
  let LucideIcon = ICONS[name];
  if (!LucideIcon) {
    LucideIcon = Circle;
  }
  const filled = weight === 'fill';
  return (
    <LucideIcon
      size={size}
      color={color}
      strokeWidth={1.9}
      fill={filled ? color : 'none'}
      fillOpacity={filled ? 0.2 : 0}
    />
  );
}

// Every icon name in the table (the icons test checks the app only uses these).
export const ICON_NAMES = Object.keys(ICONS);
