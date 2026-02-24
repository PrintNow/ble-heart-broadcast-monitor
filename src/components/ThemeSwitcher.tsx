import type { ThemeMode } from '../hooks/useTheme';
import styles from './ThemeSwitcher.module.css';

interface ThemeSwitcherProps {
  mode: ThemeMode;
  onChange: (mode: ThemeMode) => void;
}

const OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'auto', label: 'Auto' },
];

export function ThemeSwitcher({ mode, onChange }: ThemeSwitcherProps) {
  return (
    <div className={styles.wrapper} role="group" aria-label="Theme">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className={`${styles.option} ${mode === opt.value ? styles.active : ''}`}
          onClick={() => onChange(opt.value)}
          aria-pressed={mode === opt.value}
          title={`${opt.label} mode`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
