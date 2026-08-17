import { isLearningPlan } from './learningPlan';

describe('isLearningPlan', () => {
  it('accepts a complete plan with three milestones', () => {
    expect(
      isLearningPlan({
        title: 'Путь Алины к HSK 4',
        objective: 'Подготовиться к учёбе в Китае',
        encouragement: 'Цель достижима при регулярной практике.',
        milestones: [
          { timeframe: '2 месяца', outcome: 'Поддерживать простой диалог', focus: 'Разговорная речь' },
          { timeframe: '6 месяцев', outcome: 'Сдать HSK 3', focus: 'Лексика и грамматика' },
          { timeframe: '12 месяцев', outcome: 'Подготовиться к HSK 4', focus: 'Академический китайский' }
        ],
        closing: 'Trust Education поможет сохранить фокус на результате.'
      })
    ).toBe(true);
  });

  it('accepts a plan with more than three milestones', () => {
    expect(
      isLearningPlan({
        title: 'План',
        objective: 'Цель',
        encouragement: 'Текст',
        milestones: [
          { timeframe: '1 месяц', outcome: 'Диалог', focus: 'Речь' },
          { timeframe: '2 месяца', outcome: 'Понимание', focus: 'Аудирование' },
          { timeframe: '4 месяца', outcome: 'HSK 2', focus: 'Грамматика' },
          { timeframe: '6 месяцев', outcome: 'Уверенность', focus: 'Практика' },
        ],
        closing: 'Текст'
      })
    ).toBe(true);
  });
});
