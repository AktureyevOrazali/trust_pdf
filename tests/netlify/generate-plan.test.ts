import { handler, SYSTEM_PROMPT } from '../../netlify/functions/generate-plan';

describe('generate-plan handler', () => {
  it('requires a formal learner address and the full curriculum', () => {
    expect(SYSTEM_PROMPT).toContain('только на «Вы»');
    expect(SYSTEM_PROMPT).toContain('Не используй «ты», «тебе», «твой»');
    expect(SYSTEM_PROMPT).toContain('1 неделя');
    expect(SYSTEM_PROMPT).toContain('43 неделя');
  });

  it('requires a variable-length plan grounded in every learner input', () => {
    expect(SYSTEM_PROMPT).toContain('от 3 до 6 этапов');
    expect(SYSTEM_PROMPT).toContain('имени, возраста, цели и заметок пробного урока');
    expect(SYSTEM_PROMPT).toContain('сильную сторону');
    expect(SYSTEM_PROMPT).toContain('важную трудность');
    expect(SYSTEM_PROMPT).toContain('только на «Вы»');
    expect(SYSTEM_PROMPT).not.toContain('все три этапа');
  });

  it('returns a configuration error when the DeepSeek key is missing', async () => {
    const previousKey = process.env.DEEPSEEK_API_KEY;
    delete process.env.DEEPSEEK_API_KEY;

    const response = await handler(
      {
        httpMethod: 'POST',
        body: JSON.stringify({
          studentName: 'Алина',
          goal: '',
          interviewText: 'Ученик хочет подготовиться к учёбе в Китае и уверенно говорить.',
        }),
      } as never,
      {} as never,
    );

    process.env.DEEPSEEK_API_KEY = previousKey;

    if (!response) {
      throw new Error('Обработчик не вернул ответ.');
    }

    expect(response.statusCode).toBe(503);
  });
});
