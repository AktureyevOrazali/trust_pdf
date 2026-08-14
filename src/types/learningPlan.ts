export type Milestone = {
  timeframe: string;
  outcome: string;
  focus: string;
};

export type LearningPlan = {
  title: string;
  objective: string;
  encouragement: string;
  milestones: [Milestone, Milestone, Milestone];
  closing: string;
};

export type PlanRequest = {
  studentName: string;
  age: string;
  goal: string;
  interviewText: string;
};

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const isMilestone = (value: unknown): value is Milestone => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const milestone = value as Record<string, unknown>;
  return (
    isNonEmptyString(milestone.timeframe) &&
    isNonEmptyString(milestone.outcome) &&
    isNonEmptyString(milestone.focus)
  );
};

export const isLearningPlan = (value: unknown): value is LearningPlan => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const plan = value as Record<string, unknown>;
  return (
    isNonEmptyString(plan.title) &&
    isNonEmptyString(plan.objective) &&
    isNonEmptyString(plan.encouragement) &&
    Array.isArray(plan.milestones) &&
    plan.milestones.length === 3 &&
    plan.milestones.every(isMilestone) &&
    isNonEmptyString(plan.closing)
  );
};
