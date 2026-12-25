/** Categories that render an inline newsletter banner on article/tag pages. */
export const NEWSLETTER_BANNER_CATEGORIES = [
  'nascar',
  'golf',
  'track-and-field',
  'wnba',
  'tennis',
  'nfl',
] as const;

export type NewsletterBannerCategory = (typeof NEWSLETTER_BANNER_CATEGORIES)[number];

export function hasNewsletterBannerCategory(category: string): category is NewsletterBannerCategory {
  return (NEWSLETTER_BANNER_CATEGORIES as readonly string[]).includes(category);
}
