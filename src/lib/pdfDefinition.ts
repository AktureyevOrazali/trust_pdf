import type { LearningPlan } from '../types/learningPlan';

const pageWidth = 595.28;
const pageHeight = 841.89;

export type PdfBrandAssets = {
  background: string;
  mark: string;
  wordmark: string;
};

const milestoneCard = (index: number, milestone: LearningPlan['milestones'][number]) => ({
  columns: [
    {
      text: String(index + 1).padStart(2, '0'),
      style: 'milestoneNumber',
      width: 34
    },
    {
      stack: [
        { text: milestone.timeframe, style: 'milestoneTimeframe' },
        { text: milestone.outcome, style: 'milestoneOutcome' },
        { text: milestone.focus, style: 'milestoneFocus' }
      ],
      width: '*'
    }
  ],
  style: 'milestoneCard'
});

const closingBlock = (closing: string) => ({
  table: {
    widths: ['*'],
    body: [[{
      text: closing,
      style: 'closing',
      border: [true, false, false, false]
    }]]
  },
  layout: {
    hLineWidth: () => 0,
    vLineWidth: (columnIndex: number) => columnIndex === 0 ? 2 : 0,
    vLineColor: () => '#C71F25',
    paddingLeft: () => 14,
    paddingRight: () => 0,
    paddingTop: () => 7,
    paddingBottom: () => 0
  },
  margin: [0, 18, 0, 0]
});

export const buildPlanPdfDefinition = (plan: LearningPlan, assets: PdfBrandAssets) => ({
  pageSize: 'A4',
  pageMargins: [56, 150, 56, 112],
  images: {
    trustBackground: assets.background,
    trustMark: assets.mark,
    trustWordmark: assets.wordmark,
  },
  background: () => ({ image: 'trustBackground', width: pageWidth, height: pageHeight }),
  header: () => ({
    columns: [
      { width: '*', text: '' },
      { image: 'trustMark', width: 46, margin: [0, 42, 10, 0] },
      { image: 'trustWordmark', width: 132, margin: [0, 51, 0, 0] },
      { width: '*', text: '' },
    ],
  }),
  footer: (currentPage: number, pageCount: number) => ({
    text: `${currentPage} / ${pageCount}`,
    alignment: 'right',
    color: '#FFFFFF',
    bold: true,
    fontSize: 8,
    margin: [0, 30, 52, 0],
  }),
  content: [
    { text: plan.title, style: 'title' },
    {
      table: {
        widths: ['*'],
        body: [[{
          stack: [
            { text: 'ВАША ЦЕЛЬ', style: 'sectionLabel' },
            { text: plan.objective, style: 'objective' },
            { text: plan.encouragement, style: 'encouragement' }
          ],
          border: [true, false, false, false]
        }]]
      },
      layout: {
        hLineWidth: () => 0,
        vLineWidth: (columnIndex: number) => columnIndex === 0 ? 2 : 0,
        vLineColor: () => '#C71F25',
        paddingLeft: () => 14,
        paddingRight: () => 0,
        paddingTop: () => 5,
        paddingBottom: () => 7
      },
      margin: [0, 0, 0, 18]
    },
    { text: 'ШАГИ К ВАШЕМУ РЕЗУЛЬТАТУ', style: 'sectionLabel' },
    ...plan.milestones.slice(0, -1).map((milestone, index) => milestoneCard(index, milestone)),
    {
      stack: [
        milestoneCard(plan.milestones.length - 1, plan.milestones[plan.milestones.length - 1]),
        closingBlock(plan.closing)
      ],
      unbreakable: true,
      margin: plan.milestones.length > 3 ? [0, 62, 0, 0] : [0, 0, 0, 0]
    }
  ],
  styles: {
    title: { color: '#2E2020', bold: true, fontSize: 24, lineHeight: 1.08, margin: [0, 0, 0, 20] },
    sectionLabel: { color: '#A1171D', bold: true, fontSize: 9, characterSpacing: 1.1, margin: [0, 0, 0, 7] },
    objective: { color: '#2E2020', bold: true, fontSize: 15, lineHeight: 1.22, margin: [0, 0, 0, 6] },
    encouragement: { color: '#604D46', fontSize: 10.5, lineHeight: 1.35 },
    milestoneCard: { margin: [0, 0, 0, 12] },
    milestoneNumber: { color: '#C71F25', bold: true, fontSize: 12, margin: [0, 3, 0, 0] },
    milestoneTimeframe: { color: '#A1171D', bold: true, fontSize: 9, characterSpacing: 0.5, margin: [0, 0, 0, 2] },
    milestoneOutcome: { color: '#2E2020', bold: true, fontSize: 13, lineHeight: 1.15, margin: [0, 0, 0, 2] },
    milestoneFocus: { color: '#604D46', fontSize: 10, lineHeight: 1.28 },
    closing: { color: '#4E3732', bold: true, fontSize: 11, lineHeight: 1.3 }
  },
  defaultStyle: { font: 'Roboto', fontSize: 11 }
});
