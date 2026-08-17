import { afterEach, vi } from 'vitest';
import * as downloadPlanModule from './downloadPlan';

const { extractVfs } = downloadPlanModule;
const loadPdfImage = (
  downloadPlanModule as unknown as { loadPdfImage?: (url: string) => Promise<string> }
).loadPdfImage;

afterEach(() => {
  vi.unstubAllGlobals();
});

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
  it('converts a bundled PNG response into a PDF data URL', async () => {
    expect(loadPdfImage).toBeTypeOf('function');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        blob: async () => new window.Blob(['brand-image'], { type: 'image/png' }),
      } as Response),
    );

    await expect(loadPdfImage?.('/brand.png')).resolves.toMatch(/^data:image\/png;base64,/);
  });

  it('reports a missing PDF brand image', async () => {
    expect(loadPdfImage).toBeTypeOf('function');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 404 })));

    await expect(loadPdfImage?.('/missing.png')).rejects.toThrow(
      'Не удалось загрузить оформление для PDF.',
    );
  });
});
