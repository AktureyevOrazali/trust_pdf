import { afterEach, describe, expect, it, vi } from 'vitest';
import { generatePlan } from './planApi';

describe('generatePlan', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows a readable error when the endpoint returns an empty response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 404 })));

    await expect(
      generatePlan({
        studentName: 'Алина',
        age: '27',
        goal: 'Общаться в поездке',
        interviewText: 'Алина быстро включилась в диалог и хорошо повторяет интонации.'
      }),
    ).rejects.toThrow('Не удалось подключиться к сервису генерации. Попробуйте ещё раз.');
  });
});
