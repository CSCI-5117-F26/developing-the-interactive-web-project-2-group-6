export const THEMES = ['light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];
export const TIMEZONES = Intl.supportedValuesOf('timeZone');
export const DEFAULT_SETTINGS = {
  timezone: 'America/Chicago',
  theme: 'light' as Theme,
  notificationsEnabled: true
};