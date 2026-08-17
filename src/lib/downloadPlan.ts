import { buildPlanPdfDefinition } from './pdfDefinition';
import type { LearningPlan } from '../types/learningPlan';

type PdfDocument = {
  download: (fileName: string) => void;
};

type PdfMake = {
  vfs: unknown;
  addVirtualFileSystem?: (vfs: Record<string, string>) => void;
  createPdf: (definition: ReturnType<typeof buildPlanPdfDefinition>) => PdfDocument;
};

type VfsModule = {
  default?: unknown;
  pdfMake?: { vfs?: unknown };
};

const isVfs = (value: unknown): value is Record<string, string> =>
  typeof value === 'object' && value !== null && Object.values(value).every((font) => typeof font === 'string');

export const extractVfs = (module: unknown): Record<string, string> | undefined => {
  const fonts = module as VfsModule;
  const legacyVfs = (fonts.default as { pdfMake?: { vfs?: unknown } } | undefined)?.pdfMake?.vfs ?? fonts.pdfMake?.vfs;

  if (isVfs(legacyVfs)) return legacyVfs;
  if (isVfs(fonts.default)) return fonts.default;
  if (isVfs(fonts)) return fonts;
  return undefined;
};

export const downloadPlan = async (plan: LearningPlan) => {
  const [pdfMakeModule, fontsModule] = await Promise.all([
    import('pdfmake/build/pdfmake'),
    import('pdfmake/build/vfs_fonts'),
  ]);
  const pdfMake = (pdfMakeModule.default ?? pdfMakeModule) as unknown as PdfMake;
  const vfs = extractVfs(fontsModule);

  if (!vfs) {
    throw new Error('Не удалось подготовить шрифты для PDF.');
  }

  if (pdfMake.addVirtualFileSystem) {
    pdfMake.addVirtualFileSystem(vfs);
  } else {
    pdfMake.vfs = vfs;
  }
  const name = plan.title
    .toLowerCase()
    .replace(/[^а-яёa-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '');
  pdfMake.createPdf(buildPlanPdfDefinition(plan)).download(`${name || 'plan-obucheniya'}.pdf`);
};
