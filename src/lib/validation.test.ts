import { validatePlanRequest } from './validation';

describe('validatePlanRequest', () => {
  it('requires a student name', () => {
    expect(
      validatePlanRequest({
        studentName: '   ',
        age: '',
        goal: '',
        interviewText: 'Ученик хочет подготовиться к учёбе в Китае и начать уверенно говорить.'
      })
    ).toEqual({ studentName: 'Укажите имя ученика.', age: 'Укажите возраст ученика.' });
  });

  it('requires a meaningful interview text', () => {
    expect(
      validatePlanRequest({ studentName: 'Алина', age: '22', goal: '', interviewText: 'Коротко' })
    ).toEqual({ interviewText: 'Добавьте более подробный текст собеседования.' });
  });

  it('accepts only a plausible numeric age', () => {
    expect(
      validatePlanRequest({
        studentName: 'Алина',
        age: '125',
        goal: '',
        interviewText: 'Ученик хочет подготовиться к учёбе в Китае и начать уверенно говорить.',
      }),
    ).toEqual({ age: 'Укажите возраст от 3 до 100 лет.' });
  });
});
