import { isLearningPlan, type LearningPlan, type PlanRequest } from '../types/learningPlan';

type ApiPayload = {
  error?: string;
  plan?: unknown;
};

export const generatePlan = async (request: PlanRequest): Promise<LearningPlan> => {
  const response = await fetch('/.netlify/functions/generate-plan', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(request),
  });

  const payload = (await response.json()) as ApiPayload;

  if (!response.ok) {
    throw new Error(payload.error ?? 'Не удалось подготовить план. Попробуйте ещё раз.');
  }

  if (!isLearningPlan(payload.plan)) {
    throw new Error('Сервис вернул план в неожиданном формате. Попробуйте ещё раз.');
  }

  return payload.plan;
};
