import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme, type Theme } from '../../app/useTheme';
import { cn } from '../../lib/utils';

const SunIcon = ({ size = 20 }: { size?: number }) => <Sun size={size} strokeWidth={1.8} aria-hidden="true" />;
const MoonIcon = ({ size = 20 }: { size?: number }) => <Moon size={size} strokeWidth={1.8} aria-hidden="true" />;
const MonitorIcon = ({ size = 16 }: { size?: number }) => <Monitor size={size} strokeWidth={1.8} aria-hidden="true" />;

/** Compact icon button for the app header to toggle between light and dark mode. */
export function ThemeToggleButton({ className }: { className?: string }) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink hover:bg-surface-subtle transition-colors',
        className,
      )}
    >
      {isDark ? <SunIcon size={19} /> : <MoonIcon size={19} />}
    </button>
  );
}

const THEME_OPTIONS: { value: Theme; label: string; icon: (props: { size?: number }) => React.ReactNode }[] = [
  { value: 'light', label: 'Light', icon: SunIcon },
  { value: 'dark', label: 'Dark', icon: MoonIcon },
  { value: 'system', label: 'System', icon: MonitorIcon },
];

/** 3-way segmented theme selector (Light / Dark / System) for settings. */
export function ThemeSelector() {
  const { theme, setTheme } = useTheme();

  return (
    <div role="radiogroup" aria-label="Theme preference" className="inline-flex rounded-xl border border-border-subtle bg-surface-subtle p-1">
      {THEME_OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const active = theme === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setTheme(opt.value)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              active
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink',
            )}
          >
            <Icon size={15} />
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
