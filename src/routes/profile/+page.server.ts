import type { PageLoad } from './$types';

export const load: PageLoad = () => {
  const user = {
    name: 'John',
    email: 'johndoe@gmail.com',
    avatarUrl: null as string | null,
  };
  const settings = {
    location: 'US',
    climate: 'continental',
    appearance: 'light',
    notifications: true,
  }

  return {
    user, settings
  };
};