import { normalizeLearningPlan } from '../../netlify/functions/learningPlanSchema';

describe('normalizeLearningPlan', () => {
  it('rejects an AI response with fewer than three milestones', () => {
    expect(() =>
      normalizeLearningPlan({
        title: 'План',
        objective: 'Цель',
        encouragement: 'Текст',
        milestones: [
          { timeframe: '2 месяца', outcome: 'Диалог', focus: 'Речь' },
          { timeframe: '6 месяцев', outcome: 'HSK 3', focus: 'Грамматика' },
        ],
        closing: 'Текст',
      }),
    ).toThrow('План должен содержать три этапа.');
  });
});
