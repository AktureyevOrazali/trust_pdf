import { autoResizeTextarea } from './autoResizeTextarea';

describe('autoResizeTextarea', () => {
  it('sets the height to the full textarea content height', () => {
    const textarea = document.createElement('textarea');
    Object.defineProperty(textarea, 'scrollHeight', { value: 184 });

    autoResizeTextarea(textarea);

    expect(textarea.style.height).toBe('184px');
  });
});
