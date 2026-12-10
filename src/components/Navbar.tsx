import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';

export function Navbar() {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sagma_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      localStorage.setItem('sagma_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('sagma_theme', 'light');
    }
    window.dispatchEvent(new CustomEvent('sagma-theme-change', { detail: { dark } }));
  }, [dark]);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        isHome
          ? 'bg-[#F6F7F4]/90 backdrop-blur-md border-b border-[#D8E1DB]/70'
          : 'bg-white/95 backdrop-blur-md border-b border-[#D8E1DB]'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
        <Link to="/" className="flex items-center gap-3 group">
          <img
            src="/sagma-gear-logo.png"
            alt="SAGMA Gear Logo"
            className="h-10 w-10 object-contain transition-transform duration-200 group-hover:rotate-12"
          />
          <span className="font-display text-lg font-extrabold tracking-tight text-[#0D1B14]">
            SAGMA
          </span>
        </Link>

        <nav className="flex items-center gap-5 sm:gap-6">
          <Link
            to="/"
            className={`text-sm font-medium transition-colors duration-150 ${
              location.pathname === '/'
                ? 'text-[#005A32] font-semibold'
                : 'text-[#475A50] hover:text-[#0D1B14]'
            }`}
          >
            Home
          </Link>
          <Link
            to="/directory"
            className={`text-sm font-medium transition-colors duration-150 ${
              location.pathname.startsWith('/directory')
                ? 'text-[#005A32] font-semibold'
                : 'text-[#475A50] hover:text-[#0D1B14]'
            }`}
          >
            Mill directory
          </Link>
          <Link
            to="/machine/dry-destoner-w3-dia14"
            className={`text-sm font-medium transition-colors duration-150 ${
              location.pathname.startsWith('/machine/')
                ? 'text-[#005A32] font-semibold'
                : 'text-[#475A50] hover:text-[#0D1B14]'
            }`}
          >
            Dry destoner
          </Link>

          <button
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8E1DB] bg-white px-3 py-1.5 text-xs font-semibold text-[#0D1B14] hover:bg-[#EDF2EE] transition-colors duration-150 cursor-pointer"
          >
            {dark ? <Sun className="h-3.5 w-3.5 text-[#FDB813]" /> : <Moon className="h-3.5 w-3.5 text-[#005A32]" />}
            <span className="hidden sm:inline">{dark ? 'Light' : 'Dark'}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
