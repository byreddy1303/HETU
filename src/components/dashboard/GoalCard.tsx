import { Link } from 'react-router-dom';
import { CircleCheck, Hourglass, TrendingUp, TriangleAlert } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { FULL_MOCK_HREF } from '@/lib/study-signals';
import { studyGoalSetHref, type StudyGoalStatus, type StudyGoalTopic } from '@/lib/study-goal';

const number = new Intl.NumberFormat('en-IN');

const BASIS: Record<StudyGoalTopic['basis'], string> = {
  'your-reasons': 'From the reasons you chose',
  numbers: 'From your answers and times',
  'assistant-hypothesis': "Claude's guess, not checked yet"
};

function plural(count: number, word: string, many = `${word}s`) {
  return `${number.format(count)} ${count === 1 ? word : many}`;
}

function joinWords(words: readonly string[]) {
  if (words.length <= 1) return words.join('');
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

function duration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

function seconds(value: number) {
  if (value < 60) return `${value} s`;
  const rest = value % 60;
  return rest ? `${Math.floor(value / 60)} min ${rest} s` : `${value / 60} min`;
}

function intro(status: StudyGoalStatus) {
  const { goal } = status;
  const left = [...goal.excluded_subjects, ...goal.excluded_topics];
  const scope = `${plural(goal.total, 'question')} from ${plural(goal.papers, 'paper')}${
    left.length ? `, without ${joinWords(left)}` : ''
  }.`;
  if (status.state === 'not-started')
    return `${scope} It starts on ${formatDate(goal.starts_on, 'd MMMM')}.`;
  if (status.state === 'finished') return `${scope} Every pass is done.`;
  if (status.state === 'overdue')
    return `${scope} The date has passed, so finish what is left at your own pace.`;
  return `${scope} ${plural(status.days_left, 'day')} left, including today.`;
}

function focusLine(status: StudyGoalStatus) {
  const focus = status.today_progress?.focus;
  if (!focus) return null;
  if (focus.kind === 'mock' && focus.mock)
    return focus.mock.sealed
      ? `${focus.mock.label} as a full mock: three hours in one sitting, then a debrief.`
      : `${focus.mock.label} is already open, so practise what is left of it.`;
  if (focus.kind === 'catch-up') return 'A catch-up day: finish what is left of pass 1.';
  if (focus.kind === 'papers')
    return focus.style === 'recall'
      ? 'Whole papers, newest first. Solve again in full anything you got wrong or guessed.'
      : 'Whole papers, timed, at about a minute a question.';
  return focus.subjects.length
    ? `Plan for today: ${joinWords(focus.subjects)}, plus aptitude.`
    : 'Plan for today: aptitude.';
}

function PaceLine({ status }: { status: StudyGoalStatus }) {
  const pace = status.pace;
  if (!pace) return null;
  const gap = number.format(Math.abs(pace.gap));
  const days = Math.abs(pace.days);
  const about = days >= 0.5 ? `, about ${days.toFixed(1).replace(/\.0$/, '')} days` : '';
  if (pace.state === 'on-pace')
    return (
      <p className="goal-card__pace" data-state="on-pace">
        <CircleCheck size={16} aria-hidden /> On pace for pass {pace.pass}.
      </p>
    );
  if (pace.state === 'ahead')
    return (
      <p className="goal-card__pace" data-state="ahead">
        <TrendingUp size={16} aria-hidden /> Ahead of plan by {gap} questions{about}.
      </p>
    );
  return (
    <p className="goal-card__pace" data-state="behind">
      <TriangleAlert size={16} aria-hidden /> Behind plan by {gap} questions{about}. Today&apos;s
      target includes the catch-up.
    </p>
  );
}

function setMeta(subjects: readonly string[], topics: readonly string[], minutes: number) {
  const named = topics.filter((topic) => !subjects.includes(topic));
  const where =
    subjects.length === 1 && named.length
      ? `${subjects[0]}: ${joinWords(named)}.`
      : `${joinWords(subjects)}.`;
  return `${where} About ${duration(minutes)}.`;
}

export default function GoalCard({ status }: { status: StudyGoalStatus }) {
  const { goal, today_progress: progress, next, review, yesterday } = status;
  const seed = (name: string) => `goal-${status.today}-${name}`;
  const working = status.working_pass;
  const dueMocks = next?.mocks.filter((mock) => mock.due) ?? [];
  const laterMocks = next?.mocks.filter((mock) => !mock.due) ?? [];

  return (
    <section className="today-card goal-card" aria-labelledby="goal-card-title">
      <div className="goal-card__head">
        <h2 id="goal-card-title" className="today-card__title">
          {goal.title}
        </h2>
        <p className="today-card__text">{intro(status)}</p>
      </div>

      <ol className="goal-passes" aria-label="Passes">
        {status.passes.map((row) => {
          const done = row.done >= row.total;
          const now = !done && row.pass === working;
          const share = row.total ? Math.round((row.done / row.total) * 100) : 0;
          return (
            <li
              key={row.pass}
              className="goal-pass"
              data-state={done ? 'done' : now ? 'now' : 'later'}
            >
              <span className="goal-pass__name">Pass {row.pass}</span>
              <span
                className="goal-pass__bar"
                role="progressbar"
                aria-label={`Pass ${row.pass}`}
                aria-valuemin={0}
                aria-valuemax={row.total}
                aria-valuenow={row.done}
                aria-valuetext={`${number.format(row.done)} of ${number.format(row.total)}`}
              >
                <span style={{ width: `${share}%` }} />
              </span>
              <span className="goal-pass__count">
                {number.format(row.done)} of {number.format(row.total)}
              </span>
              <span className="goal-pass__due">
                {done ? 'Done' : `${now ? 'Now, ' : ''}by ${formatDate(row.due_on, 'd MMM')}`}
              </span>
            </li>
          );
        })}
      </ol>

      {status.held_for_exam ? (
        <p className="today-note">
          <Hourglass size={16} aria-hidden />
          Your exam is still open. The goal&apos;s sets and the morning review come back after you
          submit it.
        </p>
      ) : (
        <>
          {progress && (
            <div className="goal-card__block">
              <h3 className="goal-card__subtitle">Today</h3>
              {focusLine(status) && <p className="today-card__text">{focusLine(status)}</p>}
              <p className="goal-card__progress">
                {number.format(progress.gained)} of {number.format(progress.target)} questions for
                pass {progress.pass} so far.
                {progress.other_passes > 0 &&
                  ` ${plural(progress.other_passes, 'question')} from other passes answered again.`}
              </p>
              <PaceLine status={status} />
            </div>
          )}

          {next && (next.main || next.aptitude || dueMocks.length > 0) && (
            <ul className="goal-actions" aria-label="Start">
              {next.main && (
                <li>
                  <Link
                    className="today-action"
                    to={studyGoalSetHref(goal, next.main.question_uids, {
                      mode: next.main.mode,
                      seed: seed('main')
                    })}
                  >
                    {next.main.paper
                      ? `Start ${next.main.paper}${next.main.mode === 'exam' ? ', timed' : ''}`
                      : `Start ${plural(next.main.question_uids.length, 'question')}`}
                  </Link>
                  <span className="goal-actions__meta">
                    {next.main.paper
                      ? `${plural(next.main.question_uids.length, 'question')} left for pass ${working}. About ${duration(next.main.minutes)}.`
                      : setMeta(next.main.subjects, next.main.topics, next.main.minutes)}
                  </span>
                </li>
              )}
              {next.aptitude && (
                <li>
                  <Link
                    className="today-action"
                    to={studyGoalSetHref(goal, next.aptitude.question_uids, {
                      seed: seed('aptitude')
                    })}
                  >
                    Start {next.aptitude.question_uids.length} aptitude
                  </Link>
                  <span className="goal-actions__meta">
                    {setMeta(next.aptitude.subjects, next.aptitude.topics, next.aptitude.minutes)}
                  </span>
                </li>
              )}
              {dueMocks.map((mock) => (
                <li key={mock.paper_id}>
                  <Link className="today-action" to={FULL_MOCK_HREF}>
                    Take {mock.label} as a full mock
                  </Link>
                  <span className="goal-actions__meta">
                    Choose this paper in the exam hall. It stays sealed until you start it.
                  </span>
                </li>
              ))}
            </ul>
          )}
          {laterMocks.length > 0 && (
            <p className="goal-card__meta">
              Full {laterMocks.length === 1 ? 'mock' : 'mocks'}:{' '}
              {joinWords(
                laterMocks.map((mock) => `${mock.label} on ${formatDate(mock.on, 'EEEE d MMMM')}`)
              )}
              . {laterMocks.length === 1 ? 'It stays' : 'They stay'} sealed until then.
            </p>
          )}

          <div className="goal-card__block">
            <h3 className="goal-card__subtitle">Morning review</h3>
            {review ? (
              <>
                <p className="goal-card__meta">
                  {formatDate(review.day, 'EEEE d MMMM')}, looking back on{' '}
                  {formatDate(review.covers, 'd MMMM')}.
                </p>
                {review.summary
                  .split(/\n{2,}/)
                  .filter(Boolean)
                  .map((paragraph, index) => (
                    <p key={index} className="today-card__text goal-card__summary">
                      {paragraph}
                    </p>
                  ))}
                {review.topics.length > 0 && (
                  <>
                    <h4 className="goal-card__minor">Topics to look at</h4>
                    <ul className="goal-topics">
                      {review.topics.map((topic) => (
                        <li key={`${topic.subject}:${topic.topic}`}>
                          <p className="goal-topics__name">
                            {topic.topic}
                            <span className="goal-topics__subject"> in {topic.subject}</span>
                          </p>
                          <p className="today-card__text">{topic.why}</p>
                          <p className="goal-card__meta">{BASIS[topic.basis]}</p>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {review.question_uids.length > 0 && (
                  <div className="goal-card__retry">
                    {review.question_uids_left.length > 0 ? (
                      <Link
                        className="today-action"
                        to={studyGoalSetHref(goal, review.question_uids_left, {
                          seed: `goal-review-${review.day}`
                        })}
                      >
                        Re-attempt {plural(review.question_uids_left.length, 'question')}
                      </Link>
                    ) : (
                      <p className="today-card__text">
                        All {plural(review.question_uids.length, 'question')} from this review are
                        done.
                      </p>
                    )}
                    {review.question_note && (
                      <p className="goal-card__meta">{review.question_note}</p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <>
                <p className="today-card__text">
                  Each morning at {goal.review_time} Claude looks at the day before: what you
                  answered, how long it took and what went wrong. Then it picks topics and questions
                  for you here.
                </p>
                {status.retry.length > 0 && (
                  <div className="goal-card__retry">
                    <Link
                      className="today-action"
                      to={studyGoalSetHref(goal, status.retry, { seed: seed('retry') })}
                    >
                      Re-attempt {plural(status.retry.length, 'question')}
                    </Link>
                    <p className="goal-card__meta">Wrong, unsure or slow two or more days ago.</p>
                  </div>
                )}
              </>
            )}
            {yesterday && yesterday.answered > 0 && (
              <dl className="today-facts goal-card__facts">
                <div>
                  <dt>Yesterday</dt>
                  <dd>
                    {plural(yesterday.answered, 'answer')}: {number.format(yesterday.correct)}{' '}
                    right, {number.format(yesterday.wrong)} wrong
                    {yesterday.skipped ? `, ${number.format(yesterday.skipped)} skipped` : ''}.
                  </dd>
                </div>
                {yesterday.guessed_right + yesterday.unsure_right + yesterday.slow_right > 0 && (
                  <div>
                    <dt>Shaky</dt>
                    <dd>
                      {[
                        yesterday.guessed_right && `${yesterday.guessed_right} right by a guess`,
                        yesterday.unsure_right && `${yesterday.unsure_right} right but unsure`,
                        yesterday.slow_right && `${yesterday.slow_right} right but slow`
                      ]
                        .filter(Boolean)
                        .join(', ')}
                      .
                    </dd>
                  </div>
                )}
                <div>
                  <dt>Time</dt>
                  <dd>
                    {duration(yesterday.minutes)}
                    {yesterday.median_seconds != null &&
                      `, typically ${seconds(yesterday.median_seconds)} a question`}
                    .
                  </dd>
                </div>
              </dl>
            )}
          </div>
        </>
      )}
    </section>
  );
}
