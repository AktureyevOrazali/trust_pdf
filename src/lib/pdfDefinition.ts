import type { LearningPlan, Milestone } from '../types/learningPlan';

export type PdfBrandAssets = {
  logo: string;
};

const pageWidth = 595.28;
const pageHeight = 841.89;

const latticeLine = (x: number) => [
  { type: 'line', x1: x, y1: 0, x2: x, y2: 25, lineColor: '#c92332', lineWidth: 1.5 },
  { type: 'line', x1: x, y1: 25, x2: x + 18, y2: 25, lineColor: '#c92332', lineWidth: 1.5 },
  { type: 'line', x1: x + 18, y1: 25, x2: x + 18, y2: 9, lineColor: '#c92332', lineWidth: 1.5 },
  { type: 'line', x1: x + 18, y1: 9, x2: x + 36, y2: 9, lineColor: '#c92332', lineWidth: 1.5 },
];

const pageDecoration = () => ({
  canvas: [
    { type: 'rect', x: 0, y: 0, w: pageWidth, h: pageHeight, color: '#fffdf8' },
    ...Array.from({ length: 16 }, (_, index) => latticeLine(index * 38)).flat(),
    { type: 'line', x1: 24, y1: 136, x2: 24, y2: 236, lineColor: '#f4d9dc', lineWidth: 1 },
    { type: 'line', x1: 24, y1: 236, x2: 43, y2: 236, lineColor: '#f4d9dc', lineWidth: 1 },
    { type: 'line', x1: pageWidth - 24, y1: 136, x2: pageWidth - 24, y2: 236, lineColor: '#f4d9dc', lineWidth: 1 },
    { type: 'line', x1: pageWidth - 24, y1: 236, x2: pageWidth - 43, y2: 236, lineColor: '#f4d9dc', lineWidth: 1 },
    { type: 'rect', x: 0, y: 800, w: pageWidth, h: 42, color: '#c92332' },
    { type: 'line', x1: 0, y1: 796, x2: 110, y2: 779, lineColor: '#df5962', lineWidth: 4 },
    { type: 'line', x1: 92, y1: 782, x2: 218, y2: 795, lineColor: '#df5962', lineWidth: 3 },
    { type: 'line', x1: pageWidth - 240, y1: 793, x2: pageWidth - 102, y2: 778, lineColor: '#df5962', lineWidth: 3 },
    { type: 'line', x1: pageWidth - 116, y1: 779, x2: pageWidth, y2: 795, lineColor: '#df5962', lineWidth: 4 },
    { type: 'ellipse', x: 52, y: 754, r1: 8, r2: 3, color: '#f1b6bc' },
    { type: 'ellipse', x: 70, y: 746, r1: 8, r2: 3, color: '#f1b6bc' },
    { type: 'ellipse', x: 88, y: 754, r1: 8, r2: 3, color: '#f1b6bc' },
  ],
});

const milestoneBlock = (milestone: Milestone, index: number) => ({
  table: {
    widths: [48, '*'],
    body: [
      [
        { text: `${index + 1}`, style: 'milestoneNumber', margin: [0, 7, 0, 0] },
        {
          stack: [
            { text: `Этап ${index + 1}  |  ${milestone.timeframe}`, style: 'milestoneMeta' },
            { text: milestone.outcome, style: 'milestoneOutcome', margin: [0, 5, 0, 4] },
            { text: `В фокусе: ${milestone.focus}`, style: 'milestoneFocus' },
          ],
          margin: [5, 4, 6, 4],
        },
      ],
    ],
  },
  layout: {
    hLineWidth: () => 1,
    vLineWidth: () => 0,
    hLineColor: () => '#efd9da',
    paddingLeft: () => 12,
    paddingRight: () => 12,
    paddingTop: () => 10,
    paddingBottom: () => 10,
  },
  margin: [0, 0, 0, 12],
});

export const buildPlanPdfDefinition = (plan: LearningPlan, assets: PdfBrandAssets) => ({
  pageSize: 'A4',
  pageMargins: [54, 88, 54, 72],
  images: {
    trustMark: assets.logo,
  },
  background: pageDecoration,
  header: () => ({
    stack: [
      { canvas: Array.from({ length: 16 }, (_, index) => latticeLine(index * 38)).flat(), absolutePosition: { x: 0, y: 0 } },
      {
        columns: [
          {
            width: '*',
            stack: [
              { text: 'TRUST EDUCATION', style: 'brandName', margin: [54, 25, 0, 1] },
              { text: 'ПЕРСОНАЛЬНЫЙ УЧЕБНЫЙ МАРШРУТ', style: 'brandLabel', margin: [54, 0, 0, 0] },
            ],
          },
          { width: 54, image: 'trustMark', fit: [32, 32], margin: [0, 14, 54, 0] },
        ],
      },
    ],
  }),
  footer: (currentPage: number, pageCount: number) => ({
    columns: [
      { text: 'Trust Education', style: 'footer', margin: [54, 0, 0, 0] },
      { text: `${currentPage} / ${pageCount}`, style: 'footer', alignment: 'right', margin: [0, 0, 54, 0] },
    ],
  }),
  content: [
    { text: plan.title, style: 'title' },
    { text: 'Ваш личный ориентир', style: 'eyebrow', margin: [0, 4, 0, 7] },
    {
      table: {
        widths: ['*'],
        body: [[{ text: [{ text: 'Ваша цель\n', style: 'goalLabel' }, { text: plan.objective, style: 'goalText' }], margin: [18, 14, 18, 15] }]],
      },
      layout: {
        hLineWidth: () => 1,
        vLineWidth: () => 1,
        hLineColor: () => '#c92332',
        vLineColor: () => '#c92332',
      },
      margin: [0, 0, 0, 14],
    },
    {
      table: {
        widths: ['*'],
        body: [[{ text: plan.encouragement, style: 'encouragement', margin: [14, 10, 12, 10] }]],
      },
      layout: {
        hLineWidth: () => 0,
        vLineWidth: (index: number) => (index === 0 ? 4 : 0),
        vLineColor: () => '#d93643',
      },
      margin: [0, 0, 0, 22],
    },
    { text: 'Ваш путь к результату', style: 'sectionTitle', margin: [0, 0, 0, 10] },
    ...plan.milestones.map(milestoneBlock),
    {
      table: {
        widths: ['*'],
        body: [[{ text: plan.closing, style: 'closing', margin: [16, 12, 16, 12] }]],
      },
      layout: {
        hLineWidth: () => 1,
        vLineWidth: () => 1,
        hLineColor: () => '#efd9da',
        vLineColor: () => '#efd9da',
      },
      margin: [0, 4, 0, 0],
    },
  ],
  styles: {
    brandName: { color: '#202025', bold: true, fontSize: 10, characterSpacing: 0.4 },
    brandLabel: { color: '#bf2733', bold: true, fontSize: 6.5, characterSpacing: 0.7 },
    title: { color: '#242128', bold: true, fontSize: 27, lineHeight: 1.04, margin: [0, 0, 0, 8] },
    eyebrow: { color: '#bf2733', bold: true, fontSize: 9, characterSpacing: 0.25 },
    goalLabel: { color: '#bf2733', bold: true, fontSize: 10, margin: [0, 0, 0, 5] },
    goalText: { color: '#242128', bold: true, fontSize: 15, lineHeight: 1.2 },
    encouragement: { color: '#4e4245', fontSize: 10.5, lineHeight: 1.28 },
    sectionTitle: { color: '#242128', bold: true, fontSize: 16 },
    milestoneNumber: { color: '#c92332', bold: true, fontSize: 24, alignment: 'center' },
    milestoneMeta: { color: '#bf2733', bold: true, fontSize: 9 },
    milestoneOutcome: { color: '#242128', bold: true, fontSize: 11.5, lineHeight: 1.2 },
    milestoneFocus: { color: '#665d61', fontSize: 9.5, lineHeight: 1.25 },
    closing: { color: '#41373a', bold: true, fontSize: 10.5, lineHeight: 1.3, alignment: 'center' },
    footer: { color: '#ffffff', fontSize: 7.5, bold: true },
  },
  defaultStyle: { font: 'Roboto', fontSize: 10, lineHeight: 1.28 },
});
