const shared = {
  typography: {
    fontFamily: {
      sans: "'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', monospace",
    },
    fontSize: {
      xs: '12px',
      sm: '14px',
      base: '16px',
      lg: '18px',
      xl: '20px',
      '2xl': '24px',
      '3xl': '30px',
    },
    fontWeight: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
  },
  spacing: {
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    8: '32px',
    10: '40px',
  },
  radii: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    full: '9999px',
  },
}

export const darkTheme = {
  ...shared,
  colors: {
    bg: {
      base: '#080808',
      surface: '#111111',
      elevated: '#1a1a1a',
      hover: '#222222',
      active: '#2a2a2a',
    },
    border: {
      subtle: '#1f1f1f',
      default: '#2a2a2a',
      strong: '#383838',
    },
    text: {
      primary: '#ffffff',
      secondary: '#999999',
      muted: '#555555',
    },
    accent: {
      base: '#4da6ff',
      hover: '#6bb8ff',
      muted: '#4da6ff1a',
    },
    status: {
      active: '#22c55e',
      draft: '#f59e0b',
      deprecated: '#6b7280',
    },
    priority: {
      critical: '#ef4444',
      high: '#f97316',
      medium: '#4da6ff',
      low: '#6b7280',
    },
  },
  shadows: {
    sm: '0 1px 3px rgba(0,0,0,0.4)',
    md: '0 4px 12px rgba(0,0,0,0.5)',
    lg: '0 8px 24px rgba(0,0,0,0.6)',
    glow: '0 0 20px rgba(77,166,255,0.25)',
  },
}

export const lightTheme = {
  ...shared,
  colors: {
    bg: {
      base: '#ffffff',
      surface: '#f8f8f8',
      elevated: '#f0f0f0',
      hover: '#e8e8e8',
      active: '#e0e0e0',
    },
    border: {
      subtle: '#e8e8e8',
      default: '#d4d4d4',
      strong: '#b8b8b8',
    },
    text: {
      primary: '#0a0a0a',
      secondary: '#525252',
      muted: '#a3a3a3',
    },
    accent: {
      base: '#0054a1',
      hover: '#004485',
      muted: '#0054a11a',
    },
    status: {
      active: '#16a34a',
      draft: '#d97706',
      deprecated: '#6b7280',
    },
    priority: {
      critical: '#dc2626',
      high: '#ea580c',
      medium: '#0054a1',
      low: '#6b7280',
    },
  },
  shadows: {
    sm: '0 1px 3px rgba(0,0,0,0.08)',
    md: '0 4px 12px rgba(0,0,0,0.1)',
    lg: '0 8px 24px rgba(0,0,0,0.12)',
    glow: '0 0 20px rgba(0,84,161,0.2)',
  },
}

export type Theme = typeof darkTheme
