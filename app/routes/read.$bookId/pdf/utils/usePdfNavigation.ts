import { pageAtom, spreadAtom } from "../pdf-atoms";
import { genBatch } from "./func";
import { useAtom, useAtomValue } from "jotai";
import { useEffect } from "react";

export function usePdfNavigation() {
    const [pages, setPages] = useAtom(pageAtom);
    const spread = useAtomValue(spreadAtom);

    useEffect(() => {
        function changePage(event: KeyboardEvent) {
            const target = event.target as HTMLElement;

            if (target.isContentEditable) {
                return;
            }

            switch (event.key) {
                case "ArrowRight":
                    setPages((prev) => ({
                        ...prev,
                        current: Math.min(prev.total, prev.current + spread),
                    }));
                    break;

                case "ArrowLeft":
                    setPages((prev) => ({
                        ...prev,
                        current: Math.max(spread, prev.current - spread),
                    }));
                    break;
            }
        }

        window.addEventListener("keydown", changePage);

        return () => {
            window.removeEventListener("keydown", changePage);
        };
    }, [pages.current, spread]);

    useEffect(() => {
        if (!pages.batch.includes(pages.current)) {
            setPages((prev) => ({ ...prev, batch: genBatch(pages, spread) }));
        }
    }, [pages.current, spread]);

    useEffect(() => {
        if (!pages.current && !!pages.total && pages.batch.includes(0)) {
            // if during reading, current happens to be smaller than spread,
            // bitin yung magiging nakikta na num of pages, so sync up
            if (pages.current < spread) {
                setPages((prev) => ({ ...prev, current: spread }));
            }
        }
    }, [spread]);
}
