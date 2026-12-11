import { BarChart3, BookOpen, ClipboardCheck, ClipboardList, RotateCcw } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface LocalNavigationItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Other routes that belong to this place, so its menu item stays selected there. */
  also?: string[];
}

// Five places, one job each. Every other section is reachable from ⌘K search.
export const LOCAL_NAVIGATION: LocalNavigationItem[] = [
  { to: '/', label: 'Today', icon: ClipboardList },
  { to: '/pyq', label: 'Practice', icon: BookOpen, also: ['/session'] },
  {
    to: '/reattempts',
    label: 'Mistakes',
    icon: RotateCcw,
    also: ['/practice-lab', '/skills', '/concept-review']
  },
  { to: '/tests', label: 'Tests', icon: ClipboardCheck, also: ['/mocks'] },
  { to: '/progress', label: 'Progress', icon: BarChart3 }
];

function matchesRoute(pathname: string, route: string) {
  return route === '/' ? pathname === '/' : pathname === route || pathname.startsWith(`${route}/`);
}

/** Whether a place's menu item should show as the current page. */
export function isLocalNavigationActive(item: LocalNavigationItem, pathname: string) {
  return [item.to, ...(item.also ?? [])].some((route) => matchesRoute(pathname, route));
}
