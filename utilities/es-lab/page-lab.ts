/* ES Lab · what this article page is, for its own events (browser).

   The article page sets it while rendering, from what its server actually
   rendered: the test arm (or null), and whether it's ES Lab's preview.
   mark-events.ts tags scroll and section events with that arm and sends
   nothing from a preview. It's scoped to the article's slug, so it never
   tags another page the reader moves on to in the same tab. */

export type PageLab = { slug: string; variant: string | null; preview: boolean };

declare global {
    interface Window {
        __esLab?: PageLab;
    }
}

export function setPageLab(lab: PageLab): void {
    if (typeof window !== "undefined") window.__esLab = lab;
}

const current = (slug: string): PageLab | null => {
    const lab = typeof window !== "undefined" ? window.__esLab : undefined;
    return lab && lab.slug === slug ? lab : null;
};

/** The test arm this article's page rendered, or null. */
export const pageVariant = (slug: string): string | null => current(slug)?.variant ?? null;

/** ES Lab's preview of a draft: sends no events. */
export const isLabPreview = (slug: string): boolean => current(slug)?.preview ?? false;
