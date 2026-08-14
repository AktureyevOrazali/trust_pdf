import type { PlanRequest } from '../types/learningPlan';

export type PlanRequestErrors = Partial<Record<keyof PlanRequest, string>>;

export const validatePlanRequest = (request: PlanRequest): PlanRequestErrors => {
  const errors: PlanRequestErrors = {};

  if (!request.studentName.trim()) {
    errors.studentName = 'Укажите имя ученика.';
  }

  const age = Number(request.age);
  if (!request.age.trim()) {
    errors.age = 'Укажите возраст ученика.';
  } else if (!Number.isInteger(age) || age < 3 || age > 100) {
    errors.age = 'Укажите возраст от 3 до 100 лет.';
  }

  if (request.interviewText.trim().length < 20) {
    errors.interviewText = 'Добавьте более подробный текст собеседования.';
  }

  return errors;
};
