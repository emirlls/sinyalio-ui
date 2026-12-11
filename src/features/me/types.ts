/** The signed-in person's activity at a glance. */
export interface MyOverview {
  draftCount: number;
  inReviewCount: number;
  publishedCount: number;
  followingCount: number;
  confirmationCount: number;
}

export interface DeleteMyAccount {
  password: string;
}

/** What the account keeps besides the sign-in identity. */
export interface MyProfile {
  cityId: string | null;
  cityName: string | null;
}

export interface UpdateMyProfile {
  cityId: string | null;
}
