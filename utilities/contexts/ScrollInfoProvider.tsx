import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
    useRef,
    type ReactNode,
} from "react";

export type ScrollDirection = -1 | 0 | 1;

export type ScrollInfo = {
    pageScrollPercent: number;
    scrollDirection: ScrollDirection;
};

const ScrollInfoContext = createContext<ScrollInfo | null>(null);

const DEFAULT_MS_DELAY = 50;

function debounce(func: () => void, delay: number) {
    let timeoutId: ReturnType<typeof setTimeout>;
    return () => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(), delay);
    };
}

interface ScrollInfoProviderProps {
    children: ReactNode;
    msDelay?: number;
}

export function ScrollInfoProvider({ children, msDelay = DEFAULT_MS_DELAY }: ScrollInfoProviderProps) {
    const [scrollInfo, setScrollInfo] = useState<ScrollInfo>({
        pageScrollPercent: 1,
        scrollDirection: 0,
    });
    const lastScrollYRef = useRef<number>(0);
    const debouncedHandlerRef = useRef<(() => void) | null>(null);

    const updateScrollInfo = useCallback(() => {
        if (typeof window === "undefined") return;
        const currentScrollY = window.scrollY || 0;
        const scrollHeight = document.body.scrollHeight;
        const clientHeight = document.documentElement.clientHeight;
        const maxScroll = scrollHeight - clientHeight;

        let percent = maxScroll <= 0 ? 0 : (currentScrollY * 100) / maxScroll;
        percent = Math.round(Math.min(Math.max(percent, 0), 100));

        const scrollDirection: ScrollDirection =
            currentScrollY > lastScrollYRef.current ? 1 : currentScrollY < lastScrollYRef.current ? -1 : 0;
        lastScrollYRef.current = currentScrollY;

        setScrollInfo({ pageScrollPercent: percent, scrollDirection });
    }, []);

    useEffect(() => {
        debouncedHandlerRef.current = debounce(() => {
            requestAnimationFrame(updateScrollInfo);
        }, msDelay);

        updateScrollInfo();

        const handleScroll = () => {
            debouncedHandlerRef.current?.();
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, [msDelay, updateScrollInfo]);

    return (
        <ScrollInfoContext.Provider value={scrollInfo}>
            {children}
        </ScrollInfoContext.Provider>
    );
}

export function useScrollInfoContext(): ScrollInfo {
    const ctx = useContext(ScrollInfoContext);
    if (ctx === null) {
        throw new Error("useScrollInfoContext must be used within ScrollInfoProvider");
    }
    return ctx;
}
