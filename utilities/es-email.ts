/** Where a resolved `window.esEmail` value came from. */
export type EmailSource =
    | "newsletter_stored"
    | "gc_stored"
    | "sso"
    | "newsletter"
    | "athena"
    | "";

const GC_HEM_POLL_INTERVAL_MS = 5000;
const GC_HEM_POLL_TIMEOUT_MS = 30000;

/**
 * Poll `window.dataLayer` for an object carrying `gc_hem` and invoke `onFound`
 * with the value the first time it appears. Checks immediately, then every
 * `intervalMs` until found or `timeoutMs` elapses.
 *
 * Returns a cleanup function that stops polling; call it from a `useEffect`
 * cleanup to avoid leaking the interval on unmount or dependency change.
 */
export function pollDataLayerForGcHem(
    onFound: (hem: string) => void,
    intervalMs: number = GC_HEM_POLL_INTERVAL_MS,
    timeoutMs: number = GC_HEM_POLL_TIMEOUT_MS,
): () => void {
    const tryPopulate = (): boolean => {
        if (!Array.isArray(window.dataLayer)) {
            return false;
        }
        const gc = window.dataLayer.find(obj => obj && obj.gc_hem);
        if (gc && gc.gc_hem) {
            onFound(gc.gc_hem);
            return true;
        }
        return false;
    };

    if (tryPopulate()) {
        return () => {};
    }

    let elapsed = 0;
    const intervalId = setInterval(() => {
        elapsed += intervalMs;
        if (tryPopulate() || elapsed >= timeoutMs) {
            clearInterval(intervalId);
        }
    }, intervalMs);

    return () => clearInterval(intervalId);
}
