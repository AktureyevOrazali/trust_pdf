import { buildPlanPdfDefinition, type PdfBrandAssets } from './pdfDefinition';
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

const pdfAssetUrls = {
  background: new URL('../assets/trust-education-pdf-background-clean.png', import.meta.url).href,
  mark: new URL('../assets/trust-education-mark.png', import.meta.url).href,
  wordmark: new URL('../assets/trust-education-wordmark.png', import.meta.url).href,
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

export const loadPdfImage = async (url: string): Promise<string> => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Не удалось загрузить оформление для PDF.');
  }

  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
        return;
      }

      reject(new Error('Не удалось подготовить оформление для PDF.'));
    };
    reader.onerror = () => reject(reader.error ?? new Error('Не удалось подготовить оформление для PDF.'));
    reader.readAsDataURL(blob);
  });
};

export const downloadPlan = async (plan: LearningPlan) => {
  const [pdfMakeModule, fontsModule, background, mark, wordmark] = await Promise.all([
    import('pdfmake/build/pdfmake'),
    import('pdfmake/build/vfs_fonts'),
    loadPdfImage(pdfAssetUrls.background),
    loadPdfImage(pdfAssetUrls.mark),
    loadPdfImage(pdfAssetUrls.wordmark),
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
  const assets: PdfBrandAssets = { background, mark, wordmark };
  pdfMake.createPdf(buildPlanPdfDefinition(plan, assets)).download(`${name || 'plan-obucheniya'}.pdf`);
};
