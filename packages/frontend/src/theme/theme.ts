const shared = {
  typography: {
    fontFamily: {
      sans: `system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`,
      mono: `'SF Mono', 'Fira Code', 'Fira Mono', 'Roboto Mono', Consolas, monospace`,
    },
    fontSize: {
      xs: '11px',
      sm: '14px',
      base: '16px',
      lg: '18px',
      xl: '24px',
      '2xl': '32px',
      '3xl': '44px',
      '4xl': '56px',
      '5xl': '72px',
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
    7: '28px',
    8: '32px',
    10: '40px',
    12: '48px',
    16: '64px',
  },
  radii: {
    sm: '6px',
    md: '10px',
    lg: '16px',
    xl: '28px',
    full: '9999px',
  },
}

export const appTheme = {
  ...shared,
  colors: {
    bg: {
      base: '#ffffff',
      surface: '#f9fafb',
      elevated: '#ffffff',
      canvas: '#f4f7fb',
      hover: '#f8fafc',
      active: '#eef5fb',
      inverse: '#0054a1',
    },
    border: {
      subtle: '#edf0f3',
      default: '#e5e7eb',
      strong: '#d1d5db',
      inverse: 'rgba(255, 255, 255, 0.24)',
    },
    text: {
      primary: 'rgb(0, 84, 161)',
      secondary: '#33689c',
      muted: '#6b7280',
      inverse: '#ffffff',
    },
    accent: {
      base: 'rgb(0, 84, 161)',
      hover: 'rgb(0, 120, 230)',
      strong: 'rgb(0, 60, 120)',
      muted: 'rgba(0, 84, 161, 0.12)',
      soft: '#eef5fb',
    },
    status: {
      active: '#15803d',
      draft: '#ca8a04',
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
    sm: '0 6px 18px rgba(15, 23, 42, 0.04)',
    md: '0 14px 36px rgba(15, 23, 42, 0.08)',
    lg: '0 20px 52px rgba(15, 23, 42, 0.12)',
    glow: '0 0 0 4px rgba(0, 84, 161, 0.08)',
  },
}

export type Theme = typeof appTheme
