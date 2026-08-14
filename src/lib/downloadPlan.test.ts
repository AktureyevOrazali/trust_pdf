import { loadPdfImage, extractVfs } from './downloadPlan';
import { vi } from 'vitest';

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
