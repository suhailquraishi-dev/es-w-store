/**
 * Newsletter utility functions that don't depend on CSS modules.
 * This file can be imported without including component CSS in the bundle.
 */

import getAdSlotEntity from "../../utilities/ads/utilities";
import { hasNewsletterBannerCategory } from "../../utilities/constants/newsletter-banner-categories";

export function generateUniqueId(prefix: string, category: string) {
    return `${prefix}_${category}_${Math.random().toString(36).slice(2, 9)}`;
}

export const onEmailSubmitted = async (emailString: string, name: string, key: string, slug: string) => {
    // @ts-ignore
    const ppid = getCookie("ppid");

    if (!ppid) {
        console.warn('ppid not found, skipping newsletter-emails-upload API call');
    }

    const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN;
    if (!appDomain) {
        console.error('NEXT_PUBLIC_APP_DOMAIN is not set');
        return;
    }


    if (ppid) {
        await fetch(`${process.env.NEXT_PUBLIC_APP_DOMAIN}/api/newsletter-emails-upload?ppid=${ppid}&category=${key}&email=${emailString}&isGoogle=true&page=article&slug=${slug}`);
        const beehiivUrl = `${process.env.NEXT_PUBLIC_APP_DOMAIN}/api/beehiiv-add-subscription?email=${emailString}&utm_medium=article&site=${encodeURIComponent(process.env.NEXT_PUBLIC_APP_DOMAIN!)}&category=${key}&name=${name}`;
        await fetch(beehiivUrl);
    };
};

export async function onSsoNewsletterSignup(
    email: string,
    name: string,
    slug: string,
) {
    if (!slug || !email) return;

    if (typeof window !== 'undefined' && localStorage.getItem('newsletter_user')) return;

    const category = getAdSlotEntity('article', slug);
    if (!hasNewsletterBannerCategory(category)) return;

    // @ts-ignore
    if (getCookie(`newsletter_${category}`)) return;

    // @ts-ignore
    const ppid = getCookie('ppid');
    if (!ppid || ppid.includes('xxx')) return;

    try {
        await onEmailSubmitted(email, name, category, slug);
        document.cookie = `newsletter_${category}=1;path=/;max-age=315360000;`;
        localStorage.setItem('newsletter_user', JSON.stringify({
            date: new Date().toISOString(),
            email,
        }));
    } catch (err) {
        console.error('SSO newsletter signup failed:', err);
    }
}
