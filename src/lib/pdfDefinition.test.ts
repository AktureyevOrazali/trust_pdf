import { buildPlanPdfDefinition } from './pdfDefinition';
import type { LearningPlan } from '../types/learningPlan';

const plan: LearningPlan = {
  title: 'Путь Алины к HSK 4',
  objective: 'Подготовиться к учёбе в Китае',
  encouragement: 'Цель достижима при регулярной практике.',
  milestones: [
    { timeframe: '2 месяца', outcome: 'Диалог', focus: 'Речь' },
    { timeframe: '6 месяцев', outcome: 'HSK 3', focus: 'Грамматика' },
    { timeframe: '12 месяцев', outcome: 'HSK 4', focus: 'Подготовка' }
  ],
  closing: 'Trust Education рядом.'
};

test('puts all milestone outcomes into the PDF definition', () => {
  const definition = buildPlanPdfDefinition(plan);
  const output = JSON.stringify(definition);

  expect(output).toContain('Диалог');
  expect(output).toContain('HSK 3');
  expect(output).toContain('HSK 4');
});

test('builds a branded A4 page that keeps the learner plan readable over the artwork', () => {
  const definition = buildPlanPdfDefinition(plan);
  const output = JSON.stringify(definition);

  expect(definition.pageSize).toBe('A4');
  expect(output).toContain('data:image/png;base64,');
  expect((output.match(/data:image\/png;base64,/g) ?? [])).toHaveLength(2);
  expect(output).toContain(plan.objective);
  expect(output).toContain(plan.encouragement);
  expect(output).toContain(plan.closing);
  expect(output).not.toContain('"canvas"');
  expect(output).toContain('"unbreakable":true');
});
