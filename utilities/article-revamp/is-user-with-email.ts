import gtagTrigger from "../events-trigger";

const ENRICH_API_ENDPOINT = 'https://api-enrich.essentiallysports.com'

/** Empty when the cookie is not set. This file used to rely on a page-level global that the shop does not have. */
function getCookie(name: string): string {
    const match = document.cookie.split("; ").find((c) => c.startsWith(name + "="));
    return match ? match.slice(name.length + 1) : "";
}

type Response = {
    code: number
    data: {
        enrich_email: string | null
        hashed_email: string | null
        newsletter_mail: string | null
    }
    message: string
}


export async function isUserWithEmail(slug: string, localPpid: string) {

    const data = JSON.parse(localStorage.getItem("userWithEmailInfo") || "{}");
    if (data && data.hashed_email) {
        return data;
    }

    const isUserWithEmailCookiePresent = getCookie("is_user_with_email");
    if (isUserWithEmailCookiePresent && isUserWithEmailCookiePresent === "1") {
        return data;
    }
    else {
        let isUserWithEmail = 0;
        const res = await fetch(`${ENRICH_API_ENDPOINT}/v0/fetch?ppid=${localPpid}`)
        const obj: Response = await res.json()
        if (obj.code === 0 && obj.message === "Success") {
            // Store data in localStorage
            localStorage.setItem("userWithEmailInfo", JSON.stringify(obj.data));
            isUserWithEmail = 1;

            const analyticsData = { slug, ppid: localPpid };
            if ('requestIdleCallback' in window) {
                requestIdleCallback(() => gtagTrigger("UserWithEmailFound", analyticsData));
            } else {
                setTimeout(() => gtagTrigger("UserWithEmailFound", analyticsData), 0);
            }
            return obj.data;
        }
        const d = new Date();
        d.setTime(d.getTime() + 7 * 24 * 60 * 60 * 1000); // 1 week in milliseconds
        document.cookie = `is_user_with_email=${isUserWithEmail};expires=${d.toUTCString()};path=/;`;
        return {}
    }

};

export async function checkNewsletterUser(slug: string, localPpid: string) {

    let data = JSON.parse(localStorage.getItem("newsletter_user") || "{}");
    if (data && data.email) {
        return data;
    }

    const res = await fetch(`${ENRICH_API_ENDPOINT}/v0/user/newsletter?ppid=${localPpid}`);
    const obj = await res.json();
    if (obj.code === 0 && obj.message === "Success" && obj.email) {
        const currentDate = new Date().toISOString();
        data = {
            date: currentDate,
            email: obj.email
        }
        localStorage.setItem("newsletter_user", JSON.stringify(data));

        const analyticsData = { slug, ppid: localPpid };
        if ('requestIdleCallback' in window) {
            requestIdleCallback(() => gtagTrigger("NewsletterUserIdentified", analyticsData));
        } else {
            setTimeout(() => gtagTrigger("NewsletterUserIdentified", analyticsData), 0);
        }
        return data;
    }
    return {}
}