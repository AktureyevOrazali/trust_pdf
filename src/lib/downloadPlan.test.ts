import { downloadPlan, loadPdfImage, extractVfs } from './downloadPlan';
import { vi } from 'vitest';
import type { LearningPlan } from '../types/learningPlan';

const { createPdf, download } = vi.hoisted(() => ({
  createPdf: vi.fn(),
  download: vi.fn(),
}));

vi.mock('pdfmake/build/pdfmake', () => ({
  default: {
    addVirtualFileSystem: vi.fn(),
    createPdf,
  },
}));

vi.mock('pdfmake/build/vfs_fonts', () => ({
  default: { 'Roboto-Regular.ttf': 'font-data' },
  pdfMake: undefined,
}));

const plan: LearningPlan = {
  title: 'План для Алины',
  objective: 'Подготовиться к поездке в Китай.',
  encouragement: 'Вы быстро включились в задания на пробном уроке.',
  milestones: [
    { timeframe: '1 месяц', outcome: 'Освоите основы.', focus: 'Пиньинь; тоны; приветствия' },
    { timeframe: '2-3 месяца', outcome: 'Начнёте говорить.', focus: 'Диалоги; лексика; аудирование' },
    { timeframe: '4-6 месяцев', outcome: 'Закрепите уверенность.', focus: 'Речь; HSK; практика' },
  ],
  closing: 'Trust Education поддержит Вас на каждом этапе.',
};

describe('extractVfs', () => {
  it('accepts the direct virtual file system exported by pdfmake', () => {
    const vfs = { 'Roboto-Regular.ttf': 'font-data' };

    expect(extractVfs({ default: vfs })).toEqual(vfs);
  });

  it('also supports the legacy pdfMake.vfs export shape', () => {
    const vfs = { 'Roboto-Regular.ttf': 'font-data' };

    expect(extractVfs({ default: { pdfMake: { vfs } } })).toEqual(vfs);
  });
});

describe('loadPdfImage', () => {
  it('turns a supplied image URL into a PDF data URL', async () => {
    const fetchMock = vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      blob: async () => new Blob(['logo'], { type: 'image/png' }),
    } as Response);

    await expect(loadPdfImage('/trust-logo.png')).resolves.toMatch(/^data:image\/png;base64,/);

    fetchMock.mockRestore();
  });
});

describe('downloadPlan', () => {
  it('passes the Trust Education mark into the PDF definition', async () => {
    createPdf.mockReturnValue({ download });
    const fetchMock = vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      blob: async () => new Blob(['logo'], { type: 'image/png' }),
    } as Response);

    await downloadPlan(plan);

    expect(createPdf).toHaveBeenCalledWith(expect.objectContaining({
      images: expect.objectContaining({ trustMark: expect.stringMatching(/^data:image\/png;base64,/) }),
    }));

    fetchMock.mockRestore();
  });
});
