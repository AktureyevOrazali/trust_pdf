import type { Handler } from '@netlify/functions';
import { CURRICULUM_REFERENCE } from './curriculum';
import { normalizeLearningPlan } from './learningPlanSchema';

const json = (statusCode: number, payload: Record<string, unknown>) => ({
  statusCode,
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload)
});

const systemPrompt = `Ты методист Trust Education. По итогам пробного урока составь персональный, реалистичный план изучения китайского языка. Адаптируй каждый вывод к имени, возрасту, цели и заметкам пробного урока. Отвечай только JSON без markdown. Используй структуру: title, objective, encouragement, milestones (массив этапов с timeframe, outcome, focus), closing. Выбирай от 3 до 6 этапов по реальному маршруту ученика: не дроби план формально, но добавляй шаги, когда они делают путь понятнее. Пиши на русском, бережно и конкретно. Не упоминай цену, оплату или слово «клиент». Текст должен быть коротким, но живым: title - до 8 слов; objective и encouragement - до 2 коротких предложений; outcome - одно выразительное предложение о заметном результате; focus - одно содержательное предложение о том, как ученик к нему придёт. В каждом этапе используй конкретику из имени, возраста, цели и заметок пробного урока: сильную сторону, важную трудность или близкую ученику ситуацию. Пиши не шаблонно, а тепло и вовлекающе: помоги ученику увидеть себя в результате следующего шага, без громких обещаний.`;

export const SYSTEM_PROMPT = `${CURRICULUM_REFERENCE}

${systemPrompt}

Обращайтесь к ученику только на «Вы». Не используй «ты», «тебе», «твой» и неформальные повелительные формы. Формулируйте цели, результаты и завершение с уважительным обращением на «Вы». Соотносите каждый этап с последовательностью полной учебной программы: новые юниты, закрепление, фонетика, диктанты, аудирование, чтение, тесты и работа над ошибками. Не обещайте результаты или сроки, которые не соответствуют программе.`;

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return json(405, { error: 'Используйте POST-запрос.' });
  }

  if (!process.env.DEEPSEEK_API_KEY) {
    return json(503, { error: 'Генерация временно недоступна. Обратитесь к администратору.' });
  }

  try {
    const request = JSON.parse(event.body ?? '{}') as Record<string, unknown>;
    const age = typeof request.age === 'string' ? Number(request.age) : Number.NaN;
    if (typeof request.studentName !== 'string' || !request.studentName.trim() || !Number.isInteger(age) || age < 3 || age > 100 || typeof request.interviewText !== 'string' || request.interviewText.trim().length < 20) {
      return json(400, { error: 'Добавьте имя, возраст ученика и подробный текст собеседования.' });
    }

    const completion = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: 'deepseek-v4-flash',
        temperature: 0.4,
        thinking: { type: 'disabled' },
        max_tokens: 1600,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: JSON.stringify({
              studentName: request.studentName.trim(),
              age,
              goal: typeof request.goal === 'string' ? request.goal.trim() : '',
              interviewText: request.interviewText.trim()
            })
          }
        ]
      })
    });

    if (!completion.ok) {
      return json(502, { error: 'Не удалось получить план. Попробуйте ещё раз.' });
    }

    const payload = (await completion.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) {
      return json(502, { error: 'Не удалось получить план. Попробуйте ещё раз.' });
    }

    return json(200, { plan: normalizeLearningPlan(JSON.parse(content)) });
  } catch {
    return json(502, { error: 'Не удалось подготовить план. Проверьте текст и попробуйте ещё раз.' });
  }
};
