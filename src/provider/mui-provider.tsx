'use client';

import * as React from 'react';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { ThemeProvider as MuiThemeProvider, useColorScheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { muiTheme } from '@/theme/mui-theme';
import { useTheme as useNextTheme } from 'next-themes';

function ThemeSync() {
  const { theme } = useNextTheme();
  const { setMode } = useColorScheme();

  React.useEffect(() => {
    if (!theme) return;
    if (theme === 'system') {
      setMode('system');
    } else if (theme === 'dark' || theme === 'light') {
      setMode(theme);
    }
  }, [theme, setMode]);

  return null;
}

export function MuiProvider({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider>
      <MuiThemeProvider theme={muiTheme} defaultMode="system">
        <CssBaseline enableColorScheme />
        <ThemeSync />
        {children}
      </MuiThemeProvider>
    </AppRouterCacheProvider>
  );
}
