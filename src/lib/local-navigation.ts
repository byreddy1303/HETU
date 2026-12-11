import {
  BookOpen,
  BarChart3,
  ClipboardCheck,
  ClipboardList,
  LibraryBig,
  RotateCcw
} from 'lucide-react';
export const LOCAL_NAVIGATION = [
  { to: '/', label: 'Today', icon: ClipboardList },
  { to: '/pyq', label: 'Practice', icon: BookOpen },
  { to: '/tests', label: 'Tests', icon: ClipboardCheck },
  { to: '/review', label: 'Review', icon: RotateCcw },
  { to: '/knowledge', label: 'Knowledge', icon: LibraryBig },
  { to: '/progress', label: 'Progress', icon: BarChart3 }
];
