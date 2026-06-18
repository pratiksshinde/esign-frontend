import { createTheme, alpha } from '@mui/material/styles';

declare module '@mui/material/styles' {
  interface Palette {
    navy: Palette['primary'];
  }
  interface PaletteOptions {
    navy?: PaletteOptions['primary'];
  }
}

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1B2D5B',       // deep navy
      light: '#2E4A8C',
      dark: '#111D3A',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#C9993A',       // warm gold
      light: '#E3B96A',
      dark: '#A07820',
      contrastText: '#FFFFFF',
    },
    navy: {
      main: '#1B2D5B',
      light: '#2E4A8C',
      dark: '#111D3A',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F5F7FA',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1A1F36',
      secondary: '#5A6278',
    },
    divider: '#E4E8F0',
    success: { main: '#2E7D52', light: '#E8F5EE' },
    warning: { main: '#C9993A', light: '#FDF4E3' },
    error: { main: '#C62828', light: '#FDECEA' },
    info: { main: '#1565C0', light: '#E3EEF9' },
  },
  typography: {
    fontFamily: '"Inter", "Helvetica Neue", Arial, sans-serif',
    h1: { fontWeight: 700, fontSize: '2rem', letterSpacing: '-0.02em' },
    h2: { fontWeight: 700, fontSize: '1.5rem', letterSpacing: '-0.01em' },
    h3: { fontWeight: 600, fontSize: '1.25rem' },
    h4: { fontWeight: 600, fontSize: '1.1rem' },
    h5: { fontWeight: 600, fontSize: '1rem' },
    h6: { fontWeight: 600, fontSize: '0.9rem' },
    body1: { fontSize: '0.9375rem', lineHeight: 1.6 },
    body2: { fontSize: '0.875rem', lineHeight: 1.5 },
    caption: { fontSize: '0.75rem', color: '#5A6278' },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: '0.01em' },
  },
  shape: { borderRadius: 8 },
  shadows: [
    'none',
    '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
    '0 4px 12px rgba(0,0,0,0.06)',
    '0 8px 24px rgba(0,0,0,0.08)',
    '0 12px 32px rgba(0,0,0,0.1)',
    ...Array(20).fill('0 16px 48px rgba(0,0,0,0.12)'),
  ] as any,
  components: {
    MuiCssBaseline: {
      styleOverrides: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        body { background-color: #F5F7FA; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #F5F7FA; }
        ::-webkit-scrollbar-thumb { background: #C4C9D8; border-radius: 3px; }
      `,
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 8, padding: '8px 20px', fontWeight: 600 },
        containedPrimary: {
          background: 'linear-gradient(135deg, #2E4A8C 0%, #1B2D5B 100%)',
          boxShadow: '0 2px 8px rgba(27,45,91,0.3)',
          '&:hover': { boxShadow: '0 4px 12px rgba(27,45,91,0.4)' },
        },
        containedSecondary: {
          background: 'linear-gradient(135deg, #E3B96A 0%, #C9993A 100%)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
          borderRadius: 12,
          border: '1px solid #E4E8F0',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
        elevation1: { boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
        elevation2: { boxShadow: '0 4px 12px rgba(0,0,0,0.06)' },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            backgroundColor: '#F5F7FA',
            fontWeight: 600,
            fontSize: '0.8rem',
            color: '#5A6278',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            borderBottom: '2px solid #E4E8F0',
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:hover': { backgroundColor: alpha('#1B2D5B', 0.03) },
          '&:last-child td': { borderBottom: 0 },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, fontSize: '0.75rem' },
      },
    },
    MuiTextField: {
      defaultProps: { size: 'small', variant: 'outlined' },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#2E4A8C' },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: 'linear-gradient(180deg, #1B2D5B 0%, #111D3A 100%)',
          color: '#FFFFFF',
          borderRight: 'none',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          margin: '2px 8px',
          '&.Mui-selected': {
            backgroundColor: alpha('#FFFFFF', 0.15),
            '&:hover': { backgroundColor: alpha('#FFFFFF', 0.2) },
          },
          '&:hover': { backgroundColor: alpha('#FFFFFF', 0.08) },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { fontSize: '0.75rem', borderRadius: 6 },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 8 },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 16 },
      },
    },
  },
});
