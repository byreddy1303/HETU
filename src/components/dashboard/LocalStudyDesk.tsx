import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { todayISOInTimeZone, formatDate } from '@/lib/utils';
import DailyPracticePlan from '@/components/practice/DailyPracticePlan';
import TodayActions from '@/components/dashboard/TodayActions';
import PageHeader from '@/components/layout/PageHeader';
import MissionBoard from '@/components/progress/MissionBoard';
import { useStudySignals } from '@/hooks/useStudySignals';
import './today.css';

/**
 * Today (Pattern 4, dashboard): what to do now, then today's plan and whether the pace still
 * finishes in time. Each action opens its own screen; subjects live on Progress and every other
 * tool in ⌘K search. The balanced-session builder waits in one collapsed row at the end.
 */
export default function LocalStudyDesk() {
  const { userId, profile } = useAuth();
  const today = todayISOInTimeZone(profile?.timezone ?? 'Asia/Kolkata');
  const { signals, bank, bankError, retryBank } = useStudySignals();
  return (
    <div className="today">
      <PageHeader
        compact
        title="Today"
        description={formatDate(today, 'EEEE, d MMMM')}
        actions={
          <Link to="/planner" className="today-action">
            <CalendarDays size={16} aria-hidden /> Plan your day
          </Link>
        }
      />
      {userId && <TodayActions key={`${userId}:${today}`} userId={userId} today={today} />}
      {userId && (
        <div className="today-grid">
          <MissionBoard
            signals={signals}
            today={today}
            bankLoaded={bank.loaded}
            bankError={bankError}
            lastYear={bank.lastYear}
            paceLastYear={bank.paceLastYear}
            onRetryBank={retryBank}
          />
        </div>
      )}
      <details className="today-card today-extra">
        <summary>Build a balanced session</summary>
        <div className="today-extra__body">
          <DailyPracticePlan />
        </div>
      </details>
    </div>
  );
}
