import { useAtom } from "jotai";
import { useEffect } from "react";
import { isMobileAtom, vpAtom } from "~/app-atoms";

export function useVp() {
    const [vp, setVp] = useAtom(vpAtom);
    const [isMobile, setIsMobile] = useAtom(isMobileAtom);

    useEffect(() => {
        const el = document.documentElement;

        const ro = new ResizeObserver(() => {
            // layout viewport size; unaffected by pinch-zoom
            const width = el.clientWidth;
            const height = el.clientHeight;

            setVp((prev) =>
                prev?.width === width && prev?.height === height
                    ? prev
                    : { width, height },
            );
            setIsMobile(width <= 640); // no-op if unchanged
        });

        ro.observe(el);
        return () => ro.disconnect();
    }, [setVp, setIsMobile]);

    return { vp, isMobile };
}
