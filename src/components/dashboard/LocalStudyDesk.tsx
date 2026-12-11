import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { todayISOInTimeZone, formatDate } from '@/lib/utils';
import DailyPracticePlan from '@/components/practice/DailyPracticePlan';
import TodayActions from '@/components/dashboard/TodayActions';
import PageHeader from '@/components/layout/PageHeader';
import MissionBoard from '@/components/progress/MissionBoard';
import GoalCard from '@/components/dashboard/GoalCard';
import { useStudySignals } from '@/hooks/useStudySignals';
import { hasStudyGoal, useStudyGoal } from '@/lib/study-goal';
import './today.css';

/**
 * Today (Pattern 4, dashboard): what to do now, then today's plan and whether the pace still
 * finishes in time. Each action opens its own screen; subjects live on Progress and every other
 * tool in ⌘K search. The balanced-session builder waits in one collapsed row at the end.
 * While a dated study goal runs, its card is the plan and the general pace board steps aside,
 * so Today never shows two different daily targets.
 */
export default function LocalStudyDesk() {
  const { userId, profile } = useAuth();
  const today = todayISOInTimeZone(profile?.timezone ?? 'Asia/Kolkata');
  const { signals, bank, bankError, retryBank } = useStudySignals();
  const studyGoal = useStudyGoal(Boolean(userId));
  const goal = hasStudyGoal(studyGoal.status) ? studyGoal.status : null;
  const goalRuns = Boolean(goal && goal.state !== 'finished');
  const goalSettled = studyGoal.status !== null || studyGoal.error !== null;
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
          {goal && <GoalCard status={goal} />}
          {studyGoal.error && !goal && (
            <section className="today-card" aria-labelledby="goal-error-title">
              <h2 id="goal-error-title" className="today-card__title">
                Your study goal
              </h2>
              <p className="today-card__text">
                The goal could not load just now. {studyGoal.error}
              </p>
              <button type="button" className="today-action" onClick={studyGoal.retry}>
                Try again
              </button>
            </section>
          )}
          {goalSettled && !goalRuns && (
            <MissionBoard
              signals={signals}
              today={today}
              bankLoaded={bank.loaded}
              bankError={bankError}
              lastYear={bank.lastYear}
              paceLastYear={bank.paceLastYear}
              onRetryBank={retryBank}
            />
          )}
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
