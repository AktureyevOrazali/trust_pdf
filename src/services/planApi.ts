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

  const responseBody = await response.text();
  let payload: ApiPayload = {};

  if (responseBody) {
    try {
      payload = JSON.parse(responseBody) as ApiPayload;
    } catch {
      throw new Error('Не удалось подключиться к сервису генерации. Попробуйте ещё раз.');
    }
  }

  if (!response.ok) {
    throw new Error(payload.error ?? 'Не удалось подключиться к сервису генерации. Попробуйте ещё раз.');
  }

  if (!isLearningPlan(payload.plan)) {
    throw new Error('Сервис вернул план в неожиданном формате. Попробуйте ещё раз.');
  }

  return payload.plan;
};
