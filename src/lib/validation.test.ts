import { validatePlanRequest } from './validation';

describe('validatePlanRequest', () => {
  it('requires a student name', () => {
    expect(
      validatePlanRequest({
        studentName: '   ',
        goal: '',
        interviewText: 'Ученик хочет подготовиться к учёбе в Китае и начать уверенно говорить.'
      })
    ).toEqual({ studentName: 'Укажите имя ученика.' });
  });

  it('requires a meaningful interview text', () => {
    expect(
      validatePlanRequest({ studentName: 'Алина', goal: '', interviewText: 'Коротко' })
    ).toEqual({ interviewText: 'Добавьте более подробный текст собеседования.' });
  });
});
