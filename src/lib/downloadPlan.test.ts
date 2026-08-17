import { extractVfs } from './downloadPlan';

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
