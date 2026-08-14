import { type FormEvent, useEffect, useRef, useState } from 'react';
import { autoResizeTextarea } from '../lib/autoResizeTextarea';
import { downloadPlan } from '../lib/downloadPlan';
import { validatePlanRequest, type PlanRequestErrors } from '../lib/validation';
import { generatePlan } from '../services/planApi';
import type { LearningPlan, PlanRequest } from '../types/learningPlan';

type PlanModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const emptyRequest: PlanRequest = {
  studentName: '',
  age: '',
  goal: '',
  interviewText: '',
};

export const PlanModal = ({ isOpen, onClose }: PlanModalProps) => {
  const [request, setRequest] = useState<PlanRequest>(emptyRequest);
  const [errors, setErrors] = useState<PlanRequestErrors>({});
  const [plan, setPlan] = useState<LearningPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const modalRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const frame = window.requestAnimationFrame(() => {
      modalRef.current?.querySelectorAll('textarea').forEach(autoResizeTextarea);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, plan]);

  if (!isOpen) {
    return null;
  }

  const updateRequest = (field: keyof PlanRequest, value: string) => {
    setRequest((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setError('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validatePlanRequest(request);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setError('');
    setIsLoading(true);
    try {
      setPlan(await generatePlan(request));
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Не удалось подготовить план.');
    } finally {
      setIsLoading(false);
    }
  };

  const updatePlan = (field: Exclude<keyof LearningPlan, 'milestones'>, value: string) => {
    setPlan((current) => (current ? { ...current, [field]: value } : current));
  };

  const updateMilestone = (
    index: number,
    field: keyof LearningPlan['milestones'][number],
    value: string,
  ) => {
    setPlan((current) => {
      if (!current) return current;
      const milestones = current.milestones.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ) as LearningPlan['milestones'];
      return { ...current, milestones };
    });
  };

  const handleDownload = async () => {
    if (!plan) return;
    setError('');
    setIsDownloading(true);
    try {
      await downloadPlan(plan);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Не удалось скачать PDF.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="plan-modal"
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="plan-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="modal-close" type="button" aria-label="Закрыть" onClick={onClose}>
          ×
        </button>

        <div className="plan-modal__scroll">
        {!plan ? (
          <form className="plan-form" onSubmit={handleSubmit} noValidate>
            <span className="eyebrow">Персональный маршрут</span>
            <h2 id="plan-modal-title">Составьте план обучения</h2>
            <p className="modal-intro">
              Внесите итоги пробного урока — сервис подготовит основу плана, которую можно отредактировать перед скачиванием.
            </p>

            <label>
              Имя ученика
              <input
                value={request.studentName}
                onChange={(event) => updateRequest('studentName', event.target.value)}
                placeholder="Например, Алина"
                aria-invalid={Boolean(errors.studentName)}
              />
              {errors.studentName && <span className="field-error">{errors.studentName}</span>}
            </label>

            <label>
              Возраст ученика
              <input
                type="number"
                min="3"
                max="100"
                inputMode="numeric"
                value={request.age}
                onChange={(event) => updateRequest('age', event.target.value)}
                placeholder="Например, 22"
                aria-invalid={Boolean(errors.age)}
              />
              {errors.age && <span className="field-error">{errors.age}</span>}
            </label>

            <label>
              Цель обучения <span className="optional">необязательно</span>
              <input
                value={request.goal}
                onChange={(event) => updateRequest('goal', event.target.value)}
                placeholder="Например, учёба в Китае"
              />
            </label>

            <label>
              Итоги собеседования
              <textarea
                value={request.interviewText}
                onChange={(event) => updateRequest('interviewText', event.target.value)}
                onInput={(event) => autoResizeTextarea(event.currentTarget)}
                placeholder="Что уже умеет ученик, к чему стремится, что важно учесть в занятиях..."
                rows={7}
                aria-invalid={Boolean(errors.interviewText)}
              />
              {errors.interviewText && <span className="field-error">{errors.interviewText}</span>}
            </label>

            {error && <p className="form-message" role="alert">{error}</p>}
            <button className="button button--primary button--wide" type="submit" disabled={isLoading}>
              {isLoading ? 'Составляем план…' : 'Продолжить'}
            </button>
          </form>
        ) : (
          <div className="plan-editor">
            <span className="eyebrow">План готов</span>
            <h2 id="plan-modal-title">Проверьте формулировки</h2>
            <p className="modal-intro">Все поля можно изменить — в PDF попадёт именно эта версия.</p>

            <label>
              Название плана
              <input value={plan.title} onChange={(event) => updatePlan('title', event.target.value)} />
            </label>
            <label>
              Главная цель
              <textarea value={plan.objective} onChange={(event) => updatePlan('objective', event.target.value)} onInput={(event) => autoResizeTextarea(event.currentTarget)} rows={3} />
            </label>
            <label>
              Поддерживающий текст
              <textarea value={plan.encouragement} onChange={(event) => updatePlan('encouragement', event.target.value)} onInput={(event) => autoResizeTextarea(event.currentTarget)} rows={3} />
            </label>

            <div className="milestones" aria-label="Этапы обучения">
              <h3>Этапы обучения</h3>
              {plan.milestones.map((milestone, index) => (
                <fieldset key={index} className="milestone-card">
                  <legend>Этап {index + 1}</legend>
                  <label>
                    Период
                    <input value={milestone.timeframe} onChange={(event) => updateMilestone(index, 'timeframe', event.target.value)} />
                  </label>
                  <label>
                    Результат
                    <textarea value={milestone.outcome} onChange={(event) => updateMilestone(index, 'outcome', event.target.value)} onInput={(event) => autoResizeTextarea(event.currentTarget)} rows={2} />
                  </label>
                  <label>
                    В фокусе
                    <textarea value={milestone.focus} onChange={(event) => updateMilestone(index, 'focus', event.target.value)} onInput={(event) => autoResizeTextarea(event.currentTarget)} rows={2} />
                  </label>
                </fieldset>
              ))}
            </div>

            <label>
              Завершение
              <textarea value={plan.closing} onChange={(event) => updatePlan('closing', event.target.value)} onInput={(event) => autoResizeTextarea(event.currentTarget)} rows={3} />
            </label>
            {error && <p className="form-message" role="alert">{error}</p>}
            <button className="button button--primary button--wide" type="button" onClick={handleDownload} disabled={isDownloading}>
              {isDownloading ? 'Готовим PDF…' : 'Скачать PDF'}
            </button>
          </div>
        )}
        </div>
      </section>
    </div>
  );
};
