import { handler, SYSTEM_PROMPT } from '../../netlify/functions/generate-plan';

describe('generate-plan handler', () => {
  it('requires a formal learner address and the full curriculum', () => {
    expect(SYSTEM_PROMPT).toContain('только на «Вы»');
    expect(SYSTEM_PROMPT).toContain('Не используй «ты», «тебе», «твой»');
    expect(SYSTEM_PROMPT).toContain('1 неделя');
    expect(SYSTEM_PROMPT).toContain('43 неделя');
  });

  it('requires concise personal plan copy based on trial data', () => {
    expect(SYSTEM_PROMPT).toContain('имени, возрасту, цели и заметкам пробного урока');
    expect(SYSTEM_PROMPT).toContain('ровно одно короткое предложение');
    expect(SYSTEM_PROMPT).toContain('не более трёх конкретных практик');
    expect(SYSTEM_PROMPT).toContain('только на «Вы»');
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
