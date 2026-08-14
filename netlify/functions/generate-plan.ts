import type { Handler } from '@netlify/functions';
import { CURRICULUM_REFERENCE } from './curriculum';
import { normalizeLearningPlan } from './learningPlanSchema';

const json = (statusCode: number, payload: Record<string, unknown>) => ({
  statusCode,
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload)
});

const systemPrompt = `Роль: методист Trust Education. Составьте персональный, реалистичный план изучения китайского языка. Адаптируйте его к имени, возрасту, цели и заметкам пробного урока. Не используйте универсальные советы: каждая цель, сильная сторона и рекомендация должны опираться на переданные данные ученика.

Отвечайте только JSON без markdown. Используйте структуру: title, objective, encouragement, milestones (ровно 3 объекта с timeframe, outcome, focus), closing.

Сделайте план коротким и вовлекающим:
- title: 3-8 слов, отражает личное направление обучения;
- objective: ровно одно короткое предложение о цели;
- encouragement: ровно одно тёплое предложение, основанное на мотивации или сильной стороне из заметок;
- milestones: три последовательных этапа. timeframe - короткий период, outcome - ровно одно короткое предложение с конкретным результатом, focus - не более трёх конкретных практик через точку с запятой;
- closing: ровно одно уважительное мотивирующее предложение.

Пишите на русском, бережно, конкретно и без длинных абзацев. Не упоминайте цену, оплату или слово «клиент».`;

export const SYSTEM_PROMPT = `${CURRICULUM_REFERENCE}

${systemPrompt}

Обращайтесь к ученику только на «Вы». Не используй «ты», «тебе», «твой» и неформальные повелительные формы. Формулируйте цели, результаты и завершение с уважительным обращением на «Вы». Соотносите все три этапа с последовательностью полной учебной программы: новые юниты, закрепление, фонетика, диктанты, аудирование, чтение, тесты и работа над ошибками. Не обещайте результаты или сроки, которые не соответствуют программе.`;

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
