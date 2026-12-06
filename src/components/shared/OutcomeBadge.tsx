import type { MarkDecision } from '@/types';
import { getLoggedOutcome } from '@/lib/constants';
import { Badge } from '@/components/ui/Badge';

const tones = {
  ok: 'success',
  slow: 'warn',
  guess: 'guess',
  wrong: 'danger',
  neutral: 'neutral'
} as const;

export default function OutcomeBadge({
  outcome,
  decision,
  className
}: {
  outcome: string | null;
  decision?: MarkDecision | null;
  className?: string;
}) {
  const spec = getLoggedOutcome(outcome, decision);
  return (
    <Badge title={spec.label} tone={tones[spec.tone]} className={className}>
      {spec.code === 'S' ? spec.label : spec.code}
    </Badge>
  );
}
