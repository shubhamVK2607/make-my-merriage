// The "Replies" and "Tasks" cards inside the hero dashboard picture.
import { CircleCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { tealPill } from '../classes';

const card = 'flex flex-col rounded-xl border border-card-border bg-white p-4 shadow-2xs';

export function RepliesCard() {
  const { t } = useTranslation();
  const k = 'landing.dashboard.replies';

  return (
    <div className={`${card} justify-between`}>
      <div>
        <div className="mb-1 flex items-center justify-between">
          <p className="text-xs font-semibold text-ink">{t(`${k}.title`)}</p>
          <span className={`${tealPill} text-[11px] font-medium`}>{t(`${k}.status`)}</span>
        </div>
        <p className="text-[11px] text-ink-secondary">{t(`${k}.summary`)}</p>
      </div>

      <div className="my-2 flex items-center gap-4">
        <div className="relative flex size-16 shrink-0 items-center justify-center">
          <svg className="size-16 -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              className="stroke-stone-frame"
              strokeWidth="4"
            />
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke="currentColor"
              className="text-teal"
              strokeDasharray="43, 100"
              strokeLinecap="round"
              strokeWidth="4"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
            <span className="text-xs font-bold text-ink">{t(`${k}.ringValue`)}</span>
            <span className="text-[8px] text-ink-secondary">{t(`${k}.ringLabel`)}</span>
          </div>
        </div>
        <div className="flex flex-col gap-1 text-[11px]">
          <span className="font-medium text-ink">{t(`${k}.replied`)}</span>
          <span className="text-ink-secondary">{t(`${k}.attending`)}</span>
          <span className="text-ink-secondary">{t(`${k}.declined`)}</span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 border-t border-card-border pt-2 text-[11px] text-ink-secondary">
        <span className="size-1.5 shrink-0 rounded-full bg-teal" />
        <span>{t(`${k}.latest`)}</span>
      </div>
    </div>
  );
}

// Tasks in the picture; the first two are already done.
const tasks = [
  { key: 'caterer', done: true },
  { key: 'pandit', done: true },
  { key: 'whatsapp', done: false, urgent: true },
  { key: 'mehndi', done: false },
  { key: 'qr', done: false },
] as const;

export function TasksCard() {
  const { t } = useTranslation();
  const k = 'landing.dashboard.tasks';

  return (
    <div className={card}>
      <div className="mb-2 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-ink">{t(`${k}.title`)}</p>
          <p className="text-[11px] text-ink-secondary">{t(`${k}.summary`)}</p>
        </div>
        <span className={`${tealPill} text-[10px]`}>{t(`${k}.badge`)}</span>
      </div>

      <div className="flex flex-col gap-1">
        {tasks.map((task, index) => (
          <div
            key={task.key}
            className={`flex items-center gap-2 py-1 ${index < tasks.length - 1 ? 'border-b border-stone-frame' : ''}`}
          >
            {task.done ? (
              <CircleCheck className="size-3.5 shrink-0 text-teal" />
            ) : (
              <span className="size-3.5 shrink-0 rounded-full border-2 border-ink-secondary/40" />
            )}
            <span
              className={`flex-1 text-[11px] ${task.done ? 'text-ink-secondary line-through' : 'font-medium text-ink'}`}
            >
              {t(`${k}.items.${task.key}.label`)}
            </span>
            <span
              className={`text-[10px] ${
                task.done
                  ? 'text-teal'
                  : 'urgent' in task
                    ? 'font-medium text-burgundy'
                    : 'text-ink-secondary'
              }`}
            >
              {t(`${k}.items.${task.key}.due`)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
