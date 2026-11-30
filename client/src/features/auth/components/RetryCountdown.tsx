// "You can try again in 14:32": counts down to `until` once a second, then calls `onDone`.
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

function secondsLeft(until: number) {
  return Math.max(0, Math.ceil((until - Date.now()) / 1000));
}

function formatMinutesSeconds(total: number) {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function RetryCountdown({ until, onDone }: { until: number; onDone: () => void }) {
  const { t } = useTranslation();
  const [left, setLeft] = useState(() => secondsLeft(until));

  useEffect(() => {
    const timer = setInterval(() => {
      const next = secondsLeft(until);
      setLeft(next);
      if (next === 0) {
        clearInterval(timer);
        onDone();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [until, onDone]);

  return (
    <p role="timer" className="text-center text-[13px] text-ink-secondary">
      {t('auth.login.retryIn', { time: formatMinutesSeconds(left) })}
    </p>
  );
}
