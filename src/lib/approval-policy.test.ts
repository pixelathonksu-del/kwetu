import assert from "node:assert/strict";
import test from "node:test";
import {
  hasApprovalQuorum,
  isEligibleVoter,
  requiredApprovals,
} from "./approval-policy.ts";

const now = new Date("2026-12-11T00:00:00.000Z");

test("approval threshold is 20 percent rounded up, with a floor of two", () => {
  assert.equal(requiredApprovals(0), 2);
  assert.equal(requiredApprovals(1), 2);
  assert.equal(requiredApprovals(10), 2);
  assert.equal(requiredApprovals(11), 3);
  assert.equal(requiredApprovals(20), 4);
});

test("one approval cannot satisfy the small-family floor", () => {
  assert.equal(hasApprovalQuorum(3, 1), false);
  assert.equal(hasApprovalQuorum(3, 2), true);
});

test("eligibility requires verified, adult, linked and recently active membership", () => {
  const eligible = {
    verified: true,
    joinedFamily: true,
    birthDate: "1990-04-12",
    linkedPersonId: "person-1",
    lastActiveAt: "2026-01-01T00:00:00.000Z",
  };
  assert.equal(isEligibleVoter(eligible, now, 12), true);
  assert.equal(isEligibleVoter({ ...eligible, verified: false }, now, 12), false);
  assert.equal(isEligibleVoter({ ...eligible, birthDate: "2009-12-12" }, now, 12), false);
  assert.equal(isEligibleVoter({ ...eligible, linkedPersonId: null }, now, 12), false);
  assert.equal(isEligibleVoter({ ...eligible, lastActiveAt: "2025-12-10T00:00:00.000Z" }, now, 12), false);
});

test("eligibility includes exact age and activity boundaries but not future activity", () => {
  const base = {
    verified: true,
    joinedFamily: true,
    birthDate: "2008-12-11",
    linkedPersonId: "person-1",
    lastActiveAt: "2025-12-11T00:00:00.000Z",
  };
  assert.equal(isEligibleVoter(base, now, 12), true);
  assert.equal(isEligibleVoter({ ...base, birthDate: "2008-12-12" }, now, 12), false);
  assert.equal(isEligibleVoter({ ...base, lastActiveAt: "2026-12-12T00:00:00.000Z" }, now, 12), false);
});

test("leap-day birthdays use the same calendar cutoff as the database", () => {
  const leapDayVoter = {
    verified: true,
    joinedFamily: true,
    birthDate: "2008-02-29",
    linkedPersonId: "person-1",
    lastActiveAt: "2025-03-01T00:00:00.000Z",
  };
  assert.equal(
    isEligibleVoter(leapDayVoter, new Date("2026-02-28T00:00:00.000Z"), 12),
    false,
  );
  assert.equal(
    isEligibleVoter(leapDayVoter, new Date("2026-03-01T00:00:00.000Z"), 12),
    true,
  );
});
