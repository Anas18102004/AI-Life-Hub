'use client';

import { ThemeProvider } from './ThemeProvider';
import ThemeToggle from './ThemeToggle';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <ThemeToggle />
      {children}
    </ThemeProvider>
  );
}
