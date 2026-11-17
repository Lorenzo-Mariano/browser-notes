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

// export function useVp() {
//     const [vp, setVp] = useAtom(vpAtom);
//     const [isMobile, setIsMobile] = useAtom(isMobileAtom);
//
//     useEffect(() => {
//         let timeoutId: number | undefined;
//
//         const catchUp = () => {
//             clearTimeout(timeoutId);
//
//             timeoutId = window.setTimeout(() => {
//                 const { visualViewport } = window;
//                 console.log(visualViewport?.width, vp?.width);
//
//                 if (!visualViewport) {
//                     setVp({ width: 1600, height: 900 });
//                     // Fallback if visualViewport is unavailable
//                     setIsMobile(window.innerWidth <= 640);
//                     return;
//                 }
//
//                 setVp({
//                     width: visualViewport.width,
//                     height: visualViewport.height,
//                 });
//
//                 setIsMobile((prev) =>
//                     prev === visualViewport.width <= 640
//                         ? prev
//                         : visualViewport.width <= 640,
//                 );
//             }, 50);
//         };
//
//         catchUp();
//
//         window.addEventListener("resize", catchUp);
//         window.visualViewport?.addEventListener("resize", catchUp);
//
//         return () => {
//             window.removeEventListener("resize", catchUp);
//             window.visualViewport?.removeEventListener("resize", catchUp);
//             clearTimeout(timeoutId);
//         };
//     }, []);
//
//     return { vp, isMobile };
// }
