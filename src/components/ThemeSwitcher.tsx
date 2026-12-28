import { Monitor, Moon, Sun } from 'lucide-react';
import { ThemePreference } from '../hooks/useTheme';

interface ThemeSwitcherProps {
  preference: ThemePreference;
  onChange: (next: ThemePreference) => void;
}

const OPTIONS: { value: ThemePreference; label: string; Icon: typeof Monitor }[] = [
  { value: ThemePreference.SYSTEM, label: '系统', Icon: Monitor },
  { value: ThemePreference.LIGHT, label: '白天', Icon: Sun },
  { value: ThemePreference.DARK, label: '黑夜', Icon: Moon },
];

export function ThemeSwitcher({ preference, onChange }: ThemeSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="切换显示主题"
      className="no-print inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shrink-0"
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = preference === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            aria-pressed={active}
            title={`切换为${label}模式`}
            className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
              active
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
