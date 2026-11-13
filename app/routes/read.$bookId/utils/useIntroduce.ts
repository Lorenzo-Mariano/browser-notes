import { useAtom } from "jotai";
import { useEffect, useRef } from "react";
import { controlsAtom } from "~/app-atoms";

export function useIntroduce() {
    const [{ blockHiding }, setControlsState] = useAtom(controlsAtom);

    const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    function introduceControls(timer = 1000) {
        setControlsState((prev) => ({ ...prev, hide: false }));

        if (hideTimer.current) {
            clearTimeout(hideTimer.current);
        }

        if (!blockHiding) {
            hideTimer.current = setTimeout(() => {
                setControlsState((prev) => ({ ...prev, hide: true }));
            }, timer);
        }
    }

    useEffect(() => {
        introduceControls(2500);

        return () => {
            if (hideTimer.current) {
                clearTimeout(hideTimer.current);
            }
        };
    }, []);
}
