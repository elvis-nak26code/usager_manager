// src/theme.js
export const COLORS = {
  primary:       '#1B4332',
  primaryDark:   '#0F2D1F',
  primaryLight:  '#2D6A4F',
  accent:        '#40C074',
  accentLight:   '#74D99F',
  accentMuted:   '#D1FAE5',

  teal:          '#0D9488',
  blue:          '#2563EB',
  orange:        '#EA580C',
  pending:       '#D97706',
  error:         '#DC2626',
  success:       '#16A34A',
  warning:       '#D97706',

  background:    '#F0F4F1',
  surface:       '#FFFFFF',
  surfaceAlt:    '#F8FAF9',
  border:        '#D1D9D4',
  borderLight:   '#E8EEEB',

  textPrimary:   '#0F1F18',
  textSecondary: '#3D5A4A',
  textMuted:     '#7A9688',
  white:         '#FFFFFF',

  statusEnAttente:     '#FEF9C3',
  statusEnAttenteText: '#A16207',
  statusAcceptee:      '#DCFCE7',
  statusAccepteeText:  '#15803D',
  statusRejetee:       '#FEE2E2',
  statusRejeteeText:   '#B91C1C',
};

export const RADIUS = {
  sm:   6,
  md:   10,
  lg:   14,
  xl:   20,
  full: 999,
};

export const SHADOW = {
  sm: {
    shadowColor: '#0F2D1F',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#0F2D1F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 5,
  },
};