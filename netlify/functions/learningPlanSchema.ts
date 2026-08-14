import type { LearningPlan, Milestone } from '../../src/types/learningPlan';

const requireText = (value: unknown, message: string): string => {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(message);
  }

  return value.trim();
};

const normalizeMilestone = (value: unknown): Milestone => {
  if (typeof value !== 'object' || value === null) {
    throw new Error('Каждый этап должен быть заполнен.');
  }

  const milestone = value as Record<string, unknown>;
  return {
    timeframe: requireText(milestone.timeframe, 'Укажите срок этапа.'),
    outcome: requireText(milestone.outcome, 'Укажите ожидаемый результат этапа.'),
    focus: requireText(milestone.focus, 'Укажите фокус этапа.')
  };
};

export const normalizeLearningPlan = (value: unknown): LearningPlan => {
  if (typeof value !== 'object' || value === null) {
    throw new Error('Не удалось прочитать учебный план.');
  }

  const plan = value as Record<string, unknown>;
  if (!Array.isArray(plan.milestones) || plan.milestones.length !== 3) {
    throw new Error('План должен содержать три этапа.');
  }

  return {
    title: requireText(plan.title, 'Укажите заголовок плана.'),
    objective: requireText(plan.objective, 'Укажите цель обучения.'),
    encouragement: requireText(plan.encouragement, 'Укажите поддерживающий текст.'),
    milestones: plan.milestones.map(normalizeMilestone) as LearningPlan['milestones'],
    closing: requireText(plan.closing, 'Укажите заключительный текст.')
  };
};
