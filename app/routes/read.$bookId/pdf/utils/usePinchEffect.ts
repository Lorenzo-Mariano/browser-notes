import { useSetAtom } from "jotai";
import { useEffect } from "react";
import { scaleAtom } from "~/app-atoms";

export function usePinchEffect() {
    const setScale = useSetAtom(scaleAtom);

    useEffect(() => {
        const vv = window.visualViewport;
        if (!vv) return;

        let frame: number | undefined;

        const update = () => {
            if (frame !== undefined) return; // already queued this frame
            frame = requestAnimationFrame(() => {
                frame = undefined;
                // round to cut Safari noise and needless updates
                setScale(Math.round(vv.scale * 100) / 100);
            });
        };

        update();
        vv.addEventListener("resize", update);
        return () => {
            vv.removeEventListener("resize", update);
            if (frame !== undefined) cancelAnimationFrame(frame);
        };
    }, [setScale]);
}
