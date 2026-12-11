import type { PlatformUser } from '../types';

/** "Name Surname" when the user gave one, else the user name. */
export const displayName = (user: Pick<PlatformUser, 'name' | 'surname' | 'userName'>) =>
  [user.name, user.surname].filter((part) => part?.trim()).join(' ') || user.userName;
