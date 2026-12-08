import type { PageLoad } from './$types';

export const load: PageLoad = () => {
  const user = {
    name: 'John04',
    email: 'johndoe@gmail.com',
    avatarUrl: null as string | null,
  };
  const settings = {
    location: 'US',
    climate: 'continental',
    appearance: 'light',
    notifications: true,
  }
  const selects = [
    {
      key: 'location',
      label: 'Location',
      options: { US: 'United States', MX: 'Mexico', CA: 'Canada' }
    },
    {
      key: 'climate',
      label: 'Climate',
      options: { temperate: 'Temperate', dry: 'Dry', continental: 'Continental' }
    },
    {
      key: 'appearance',
      label: 'Appearance',
      options: { light: 'Light', dark: 'Dark' }
    }
  ] as const;

  return {
    user, settings, selects
  };
};