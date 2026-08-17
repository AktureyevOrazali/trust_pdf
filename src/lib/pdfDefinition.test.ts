import { buildPlanPdfDefinition } from './pdfDefinition';
import type { LearningPlan } from '../types/learningPlan';

const assets = {
  background: 'data:image/png;base64,background',
  mark: 'data:image/png;base64,mark',
  wordmark: 'data:image/png;base64,wordmark'
};

const buildDefinition = buildPlanPdfDefinition as unknown as (
  input: LearningPlan,
  brandAssets: typeof assets,
) => ReturnType<typeof buildPlanPdfDefinition> & {
  background: (...args: unknown[]) => unknown;
  header: (...args: unknown[]) => unknown;
  footer: (currentPage: number, pageCount: number) => unknown;
};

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
  const definition = buildDefinition(plan, assets);
  const output = JSON.stringify(definition);

  expect(output).toContain('Диалог');
  expect(output).toContain('HSK 3');
  expect(output).toContain('HSK 4');
});

test('builds a branded A4 page that keeps the learner plan readable over the artwork', () => {
  const definition = buildDefinition(plan, assets);
  const output = JSON.stringify(definition);

  expect(definition.pageSize).toBe('A4');
  expect(output).toContain('data:image/png;base64,');
  expect((output.match(/data:image\/png;base64,/g) ?? [])).toHaveLength(3);
  expect(output).toContain(plan.objective);
  expect(output).toContain(plan.encouragement);
  expect(output).toContain(plan.closing);
  expect(output).not.toContain('"canvas"');
  expect(output).toContain('"unbreakable":true');
});

test('repeats the Trust Education logo and page frame on every page', () => {
  const definition = buildDefinition(plan, assets);
  const firstHeader = JSON.stringify(definition.header(1, 2));
  const secondHeader = JSON.stringify(definition.header(2, 2));
  const secondBackground = JSON.stringify(definition.background(2, { width: 595.28, height: 841.89 }));

  expect(firstHeader).toContain('trustMark');
  expect(firstHeader).toContain('trustWordmark');
  expect(secondHeader).toContain('trustMark');
  expect(secondHeader).toContain('trustWordmark');
  expect(secondBackground).toContain('trustBackground');
  expect(JSON.stringify(definition.footer(2, 2))).toContain('2 / 2');
});
