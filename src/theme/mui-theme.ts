'use client';

import { createTheme, alpha } from '@mui/material/styles';

export const muiTheme = createTheme({
  cssVariables: {
    colorSchemeSelector: 'data-mui-color-scheme',
  },
  colorSchemes: {
    light: {
      palette: {
        primary: {
          main: '#0b6b70',
          light: '#4fb3b0',
          dark: '#084f53',
          contrastText: '#ffffff',
        },
        secondary: {
          main: '#7c3aed',
          light: '#a78bfa',
          dark: '#5b21b6',
          contrastText: '#ffffff',
        },
        success: {
          main: '#10b981',
          light: '#34d399',
          dark: '#059669',
        },
        warning: {
          main: '#f59e0b',
          light: '#fbbf24',
          dark: '#d97706',
        },
        error: {
          main: '#ef4444',
          light: '#f87171',
          dark: '#dc2626',
        },
        background: {
          default: '#eef4f3',
          paper: '#ffffff',
        },
        text: {
          primary: '#11292c',
          secondary: '#48605f',
        },
        divider: 'rgba(0, 0, 0, 0.08)',
      },
    },
    dark: {
      palette: {
        primary: {
          main: '#45bdb8',
          light: '#4fb3b0',
          dark: '#084f53',
          contrastText: '#ffffff',
        },
        secondary: {
          main: '#a855f7',
          light: '#c084fc',
          dark: '#7e22ce',
          contrastText: '#ffffff',
        },
        success: {
          main: '#10b981',
          light: '#34d399',
          dark: '#059669',
        },
        warning: {
          main: '#f59e0b',
          light: '#fbbf24',
          dark: '#d97706',
        },
        error: {
          main: '#f87171',
          light: '#fca5a5',
          dark: '#ef4444',
        },
        background: {
          default: '#0b191b',
          paper: '#12262a',
        },
        text: {
          primary: '#e6f1ef',
          secondary: '#9db6b5',
        },
        divider: 'rgba(255, 255, 255, 0.1)',
      },
    },
  },
  typography: {
    fontFamily: 'var(--font-readex), "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
    h1: {
      fontWeight: 800,
      letterSpacing: '-0.025em',
    },
    h2: {
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h3: {
      fontWeight: 700,
      letterSpacing: '-0.015em',
    },
    h4: {
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
    subtitle1: {
      lineHeight: 1.6,
    },
    body1: {
      lineHeight: 1.6,
    },
    body2: {
      lineHeight: 1.5,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '8px 16px',
          fontWeight: 600,
          boxShadow: 'none',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(11, 107, 112, 0.15)',
            transform: 'translateY(-1px)',
          },
          '&:active': {
            transform: 'translateY(0)',
          },
        },
        contained: {
          background: 'linear-gradient(135deg, #0b6b70 0%, #084f53 100%)',
          color: '#ffffff',
          '&:hover': {
            background: 'linear-gradient(135deg, #084f53 0%, #063d40 100%)',
          },
        },
        outlined: {
          borderColor: 'var(--mui-palette-divider)',
          '&:hover': {
            borderColor: 'var(--mui-palette-primary-main)',
            backgroundColor: alpha('#45bdb8', 0.08),
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          backgroundImage: 'none',
          boxShadow: '0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 2px 6px -1px rgba(0, 0, 0, 0.03)',
          border: '1px solid var(--mui-palette-divider)',
          backdropFilter: 'blur(8px)',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        rounded: {
          borderRadius: 16,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
          fontSize: '0.75rem',
          height: 26,
        },
        outlined: {
          borderColor: 'var(--mui-palette-divider)',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.85rem',
          borderRadius: 8,
          minHeight: 36,
          padding: '6px 16px',
          marginRight: 4,
          transition: 'all 0.2s ease',
          '&.Mui-selected': {
            color: 'var(--mui-palette-primary-main)',
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          minHeight: 36,
        },
        indicator: {
          height: 3,
          borderRadius: '3px 3px 0 0',
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 12,
          border: '1px solid var(--mui-palette-divider)',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem',
          borderRadius: 8,
          margin: '2px 6px',
          padding: '8px 12px',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          borderRadius: 8,
          fontSize: '0.75rem',
          fontWeight: 500,
          padding: '6px 10px',
        },
      },
    },
  },
});

export default muiTheme;
