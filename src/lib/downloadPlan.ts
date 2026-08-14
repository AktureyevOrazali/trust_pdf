import { buildPlanPdfDefinition } from './pdfDefinition';
import type { LearningPlan } from '../types/learningPlan';

type PdfDocument = {
  download: (fileName: string) => void;
};

type PdfMake = {
  vfs: unknown;
  createPdf: (definition: ReturnType<typeof buildPlanPdfDefinition>) => PdfDocument;
};

export const downloadPlan = async (plan: LearningPlan) => {
  const [pdfMakeModule, fontsModule] = await Promise.all([
    import('pdfmake/build/pdfmake'),
    import('pdfmake/build/vfs_fonts'),
  ]);
  const pdfMake = (pdfMakeModule.default ?? pdfMakeModule) as unknown as PdfMake;
  const fonts = fontsModule as unknown as {
    default?: { pdfMake?: { vfs?: unknown } };
    pdfMake?: { vfs?: unknown };
  };
  const vfs = fonts.default?.pdfMake?.vfs ?? fonts.pdfMake?.vfs;

  if (!vfs) {
    throw new Error('Не удалось подготовить шрифты для PDF.');
  }

  pdfMake.vfs = vfs;
  const name = plan.title
    .toLowerCase()
    .replace(/[^а-яёa-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '');
  pdfMake.createPdf(buildPlanPdfDefinition(plan)).download(`${name || 'plan-obucheniya'}.pdf`);
};
