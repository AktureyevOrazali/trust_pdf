import type { PlanRequest } from '../types/learningPlan';

export type PlanRequestErrors = Partial<Record<keyof PlanRequest, string>>;

export const validatePlanRequest = (request: PlanRequest): PlanRequestErrors => {
  const errors: PlanRequestErrors = {};

  if (!request.studentName.trim()) {
    errors.studentName = 'Укажите имя ученика.';
  }

  if (request.interviewText.trim().length < 20) {
    errors.interviewText = 'Добавьте более подробный текст собеседования.';
  }

  return errors;
};
