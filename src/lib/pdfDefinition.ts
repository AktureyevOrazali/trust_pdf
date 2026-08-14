import type { LearningPlan } from '../types/learningPlan';

export const buildPlanPdfDefinition = (plan: LearningPlan) => ({
  content: [
    { text: 'Trust Education', style: 'brand' },
    { text: plan.title, style: 'title' },
    { text: 'Ваша цель', style: 'heading' },
    { text: plan.objective },
    { text: plan.encouragement, style: 'encouragement' },
    { text: 'Ваш путь обучения', style: 'heading' },
    ...plan.milestones.flatMap((milestone) => [
      { text: milestone.timeframe, style: 'milestoneTimeframe' },
      { text: milestone.outcome, style: 'milestoneOutcome' },
      { text: milestone.focus, style: 'milestoneFocus' }
    ]),
    { text: plan.closing, style: 'closing' }
  ],
  styles: {
    brand: { color: '#bf2733', bold: true, fontSize: 15, margin: [0, 0, 0, 28] },
    title: { fontSize: 27, bold: true, color: '#282225', margin: [0, 0, 0, 22] },
    heading: { fontSize: 16, bold: true, color: '#282225', margin: [0, 18, 0, 7] },
    encouragement: { color: '#665c5f', margin: [0, 12, 0, 5] },
    milestoneTimeframe: { color: '#bf2733', bold: true, margin: [0, 13, 0, 3] },
    milestoneOutcome: { bold: true, color: '#282225', margin: [0, 0, 0, 3] },
    milestoneFocus: { color: '#665c5f', margin: [0, 0, 0, 2] },
    closing: { color: '#665c5f', margin: [0, 24, 0, 0] }
  },
  defaultStyle: { font: 'Roboto', fontSize: 11, lineHeight: 1.35 },
  pageMargins: [48, 54, 48, 54]
});
