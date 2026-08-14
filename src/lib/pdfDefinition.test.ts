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
  const definition = buildPlanPdfDefinition(plan, { logo: 'data:image/png;base64,logo' });
  const output = JSON.stringify(definition);

  expect(output).toContain('data:image/png;base64,logo');
  expect(output).toContain('Ваша цель');
  expect(output).toContain('Этап 1');
  expect(output).toContain('Диалог');
  expect(output).toContain('HSK 3');
  expect(output).toContain('HSK 4');
  expect(output).not.toContain('"fillColor"');
  expect(definition.pageSize).toBe('A4');
  expect(definition.background).toBeDefined();

  const goalBlock = definition.content[2] as { layout: { vLineColor: () => string } };
  expect(goalBlock.layout.vLineColor()).toBe('#c92332');

  const header = definition.header(1, 1) as { stack: Array<{ canvas?: unknown[] }> };
  expect(header.stack[0].canvas).toHaveLength(64);
});
