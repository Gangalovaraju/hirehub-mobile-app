// HireHub Design System - Mobile
export const Colors = {
  primary: '#2563EB',      // blue-600
  primaryLight: '#EFF6FF', // blue-50
  primaryDark: '#1D4ED8',  // blue-700

  success: '#16A34A',
  successLight: '#F0FDF4',
  warning: '#D97706',
  warningLight: '#FFFBEB',
  danger: '#DC2626',
  dangerLight: '#FEF2F2',
  purple: '#7C3AED',
  purpleLight: '#F5F3FF',
  teal: '#0D9488',
  tealLight: '#F0FDFA',

  gray900: '#111827',
  gray800: '#1F2937',
  gray700: '#374151',
  gray600: '#4B5563',
  gray500: '#6B7280',
  gray400: '#9CA3AF',
  gray300: '#D1D5DB',
  gray200: '#E5E7EB',
  gray100: '#F3F4F6',
  gray50: '#F9FAFB',

  white: '#FFFFFF',
  background: '#F9FAFB',
  card: '#FFFFFF',
  border: '#E5E7EB',
  borderLight: '#F3F4F6',
};

export const Typography = {
  xs: 11,
  sm: 13,
  base: 15,
  lg: 17,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
};

export const Spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
};

export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  full: 9999,
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
};

export const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  APPLIED:   { bg: Colors.gray100, text: Colors.gray600, border: Colors.gray200 },
  SCREENING: { bg: Colors.primaryLight, text: Colors.primary, border: '#BFDBFE' },
  INTERVIEW: { bg: Colors.warningLight, text: Colors.warning, border: '#FDE68A' },
  ROUND2:    { bg: Colors.purpleLight, text: Colors.purple, border: '#DDD6FE' },
  OFFER:     { bg: Colors.successLight, text: Colors.success, border: '#BBF7D0' },
  REJECTED:  { bg: Colors.dangerLight, text: Colors.danger, border: '#FECACA' },
  ACTIVE:    { bg: Colors.successLight, text: Colors.success, border: '#BBF7D0' },
  CLOSED:    { bg: Colors.gray100, text: Colors.gray500, border: Colors.gray200 },
  DRAFT:     { bg: '#FFFBEB', text: Colors.warning, border: '#FDE68A' },
  REMOTE:    { bg: Colors.tealLight, text: Colors.teal, border: '#99F6E4' },
  HYBRID:    { bg: Colors.warningLight, text: Colors.warning, border: '#FDE68A' },
  ONSITE:    { bg: Colors.primaryLight, text: Colors.primary, border: '#BFDBFE' },
  SEEKER:    { bg: Colors.primaryLight, text: Colors.primary, border: '#BFDBFE' },
  RECRUITER: { bg: Colors.purpleLight, text: Colors.purple, border: '#DDD6FE' },
  ADMIN:     { bg: Colors.dangerLight, text: Colors.danger, border: '#FECACA' },
};
