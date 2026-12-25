import { isLabPreview, pageVariant } from "../es-lab/page-lab";

// Values are encoded so the article URL's own query (utm_*, phone_hash) stays inside pageUrl.
// variant: the ES Lab test arm the article page rendered (utilities/es-lab/page-lab.ts), for the
// events' variant column; nothing outside a test.
function scrollDepthUrl(slug: string, scrollPercent: string | number) {
    const params = new URLSearchParams({
        evt: "scrollDepth",
        scrollPercentage: String(scrollPercent),
        slug,
        source: document.referrer,
        userAgent: navigator.userAgent,
        pageUrl: window.location.href,
    })
    const v = pageVariant(slug)
    if (v) params.set("variant", v)
    return `/api/track/?${params.toString()}`
}

function markScrollEvent(slug: string, scrollPercent: any) {
    if (isLabPreview(slug)) return
    fetch(scrollDepthUrl(slug, scrollPercent))
        .catch(err => console.error(err))
}

function markSectionScrollEvent(slug: string, section: any, traffic: any) {
    if (isLabPreview(slug)) return
    const v = pageVariant(slug)
    fetch(`/api/track/?evt=scrollSection&section=${section}&slug=${slug}&traffic=${traffic}${v ? `&variant=${v}` : ""}`)
        .catch(err => console.error(err))
}

export { markScrollEvent, markSectionScrollEvent, scrollDepthUrl }
