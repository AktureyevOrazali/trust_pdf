import pdfBackground from '../assets/trust-education-pdf-background-clean.png?inline';
import trustEducationMark from '../assets/trust-education-mark.png?inline';
import type { LearningPlan } from '../types/learningPlan';

const pageWidth = 595.28;
const pageHeight = 841.89;

const milestoneCard = (index: number, milestone: LearningPlan['milestones'][number]) => ({
  columns: [
    {
      text: `0${index + 1}`,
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

export const buildPlanPdfDefinition = (plan: LearningPlan) => ({
  pageSize: 'A4',
  pageMargins: [52, 112, 52, 108],
  background: {
    image: pdfBackground,
    width: pageWidth,
    height: pageHeight
  },
  content: [
    {
      columns: [
        { image: trustEducationMark, width: 42, margin: [0, 0, 10, 0] },
        {
          stack: [
            { text: 'TRUST EDUCATION', style: 'brand' },
            { text: 'Ваш персональный маршрут', style: 'brandCaption' }
          ],
          width: '*'
        }
      ],
      margin: [0, 0, 0, 22]
    },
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
    { text: 'ТРИ ШАГА К РЕЗУЛЬТАТУ', style: 'sectionLabel' },
    ...plan.milestones.map((milestone, index) => milestoneCard(index, milestone)),
    {
      table: {
        widths: ['*'],
        body: [[{
          text: plan.closing,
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
    }
  ],
  styles: {
    brand: { color: '#9D1820', bold: true, fontSize: 13, characterSpacing: 0.8, margin: [0, 5, 0, 2] },
    brandCaption: { color: '#6B5C54', fontSize: 8 },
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
