import { Link } from 'react-router-dom';
import { differenceInCalendarDays, format, parseISO } from 'date-fns';
import { CalendarDays } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { usePrefsStore } from '@/stores/prefs';
import { EXAM_DATE_DEFAULT } from '@/lib/constants';
import ThemeToggle from '@/components/shared/ThemeToggle';
import OfflineBadge from '@/components/shared/OfflineBadge';
import SyncStatusBadge from '@/components/shared/SyncStatusBadge';
import { cn } from '@/lib/utils';

/** Days to the exam, from the profile's exam date; null when the countdown is turned off. */
function useExamCountdown() {
  const { profile } = useAuth();
  const showCountdown = usePrefsStore((s) => s.showCountdown);
  const examDate = parseISO(profile?.exam_date ?? EXAM_DATE_DEFAULT);
  const daysLeft = differenceInCalendarDays(examDate, new Date());
  if (!showCountdown) return null;
  const label =
    daysLeft > 0
      ? `${daysLeft} days to GATE`
      : daysLeft === 0
        ? 'GATE exam today'
        : 'Exam date passed';
  return { daysLeft, examDate, label };
}

/** The countdown card at the foot of the sidebar. */
export function SidebarCountdown() {
  const countdown = useExamCountdown();
  if (!countdown) return null;
  const { daysLeft, examDate, label } = countdown;
  const dateLabel = format(examDate, 'EEE, d MMM');
  return (
    <Link
      to="/planner"
      className="workspace-sidebar-countdown"
      aria-label={`${label}, ${dateLabel}. Open planner`}
    >
      <strong>
        {daysLeft > 0
          ? `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} to GATE`
          : daysLeft === 0
            ? 'GATE is today'
            : 'Exam date passed'}
      </strong>
      <span>{dateLabel}</span>
    </Link>
  );
}

export function ExamCountdown({ className }: { className?: string }) {
  const countdown = useExamCountdown();
  if (!countdown) return null;
  const { daysLeft, label } = countdown;
  return (
    <Link
      to="/planner"
      className={cn('workspace-countdown', className)}
      aria-label={`${label}. Open planner`}
      title={`${label}. Open planner`}
    >
      <CalendarDays size={14} aria-hidden />
      <span>
        {daysLeft > 0 ? (
          <>
            <strong>{daysLeft}</strong>
            <span className="workspace-countdown__full"> days to GATE</span>
            <span className="workspace-countdown__short">d</span>
          </>
        ) : daysLeft === 0 ? (
          'Exam day'
        ) : (
          'Exam passed'
        )}
      </span>
    </Link>
  );
}

export default function TopRightControls({ className }: { className?: string }) {
  return (
    <div className={cn('workspace-controls', className)}>
      <OfflineBadge />
      <SyncStatusBadge />
      <ExamCountdown />
      <ThemeToggle className="workspace-theme-toggle" />
    </div>
  );
}
