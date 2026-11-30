// A password input with a lock icon and an eye button that shows or hides what was typed.
import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { TextField, type TextFieldProps } from './TextField';

export function PasswordField(props: Omit<TextFieldProps, 'icon' | 'type' | 'trailing'>) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <TextField
      {...props}
      icon={Lock}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={t(visible ? 'components.password.hide' : 'components.password.show')}
          aria-pressed={visible}
          aria-controls={props.id}
          className="absolute right-2 flex size-8 cursor-pointer items-center justify-center rounded-md text-ink-secondary transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-burgundy"
        >
          <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
        </button>
      }
    />
  );
}
