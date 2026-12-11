export type VoteChoice = "approve" | "decline" | "abstain";

export interface VoterEligibility {
  verified: boolean;
  joinedFamily: boolean;
  birthDate: string | null;
  linkedPersonId: string | null;
  lastActiveAt: string | null;
}

export const DEFAULT_ACTIVE_WITHIN_MONTHS = 12;
export const MINIMUM_APPROVALS = 2;
export const APPROVAL_PERCENT = 0.2;

function isAdult(birthDate: string | null, now: Date): boolean {
  if (!birthDate) return false;
  const date = new Date(`${birthDate}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return false;
  return date <= subtractUtcMonths(now, 18 * 12);
}

function subtractUtcMonths(date: Date, months: number): Date {
  const result = new Date(date);
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() - months);
  const lastDay = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
  ).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result;
}

export function isEligibleVoter(
  voter: VoterEligibility,
  now: Date,
  activeWithinMonths: number,
): boolean {
  if (
    !voter.verified ||
    !voter.joinedFamily ||
    !voter.linkedPersonId ||
    !isAdult(voter.birthDate, now) ||
    !voter.lastActiveAt ||
    !Number.isInteger(activeWithinMonths) ||
    activeWithinMonths < 0
  ) {
    return false;
  }

  const lastActive = new Date(voter.lastActiveAt);
  if (Number.isNaN(lastActive.getTime()) || lastActive > now) return false;

  const cutoff = subtractUtcMonths(now, activeWithinMonths);
  return lastActive >= cutoff;
}

export function requiredApprovals(
  eligibleVoters: number,
): number {
  return Math.max(MINIMUM_APPROVALS, Math.ceil(eligibleVoters * APPROVAL_PERCENT));
}

export function hasApprovalQuorum(
  eligibleVoters: number,
  approvals: number,
): boolean {
  return approvals >= requiredApprovals(eligibleVoters);
}
