import { handler } from '../../netlify/functions/generate-plan';

describe('generate-plan handler', () => {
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
