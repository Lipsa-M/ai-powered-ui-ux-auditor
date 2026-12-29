import { useEffect, useState } from 'react';
import { MoonIcon, SunIcon } from '@phosphor-icons/react';
import Logo from './Logo';
import { checkHealth } from '../config/api';

export default function Navbar({ onReset, theme, onToggleTheme }) {
  const [serverOffline, setServerOffline] = useState(false);

  useEffect(() => {
    checkHealth().then((online) => setServerOffline(!online));
  }, []);

  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <header className="max-w-6xl mx-auto px-5 sm:px-8 h-18 flex items-center justify-between">
      <button type="button" onClick={onReset} aria-label="UIReviewer home" className="flex items-center gap-2 rounded">
        <Logo />
        <span className="text-lg font-semibold tracking-tight">UIReviewer</span>
      </button>

      <div className="flex items-center gap-4">
        {serverOffline && (
          <p role="status" className="text-sm text-high">
            Server offline
          </p>
        )}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${nextTheme} theme`}
          className="p-2.5 -mr-2.5 rounded-md text-muted hover:text-ink transition-colors"
        >
          {theme === 'dark' ? <SunIcon size={20} /> : <MoonIcon size={20} />}
        </button>
      </div>
    </header>
  );
}
