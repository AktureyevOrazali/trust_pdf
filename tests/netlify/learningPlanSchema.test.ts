import { normalizeLearningPlan } from '../../netlify/functions/learningPlanSchema';

describe('normalizeLearningPlan', () => {
  it('keeps every milestone when an individual plan needs more than three steps', () => {
    const plan = normalizeLearningPlan({
      title: 'План',
      objective: 'Цель',
      encouragement: 'Текст',
      milestones: [
        { timeframe: '1 месяц', outcome: 'Диалог', focus: 'Речь' },
        { timeframe: '2 месяца', outcome: 'Понимание', focus: 'Аудирование' },
        { timeframe: '4 месяца', outcome: 'HSK 2', focus: 'Грамматика' },
        { timeframe: '6 месяцев', outcome: 'Уверенность', focus: 'Практика' },
      ],
      closing: 'Текст',
    });

    expect(plan.milestones).toHaveLength(4);
  });
});
