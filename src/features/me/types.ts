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
