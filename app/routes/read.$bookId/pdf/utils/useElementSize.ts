import { pageAtom } from "../pdf-atoms";
import { useAtomValue } from "jotai";
import { useEffect, useRef, useState } from "react";

export function useElementSize() {
    const pages = useAtomValue(pageAtom);
    const ref = useRef(null);
    const [size, setSize] = useState({ width: 0, height: 0 });

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const observer = new ResizeObserver(([entry]) => {
            const { width, height } = entry.borderBoxSize?.[0]
                ? {
                      width: entry.borderBoxSize[0].inlineSize,
                      height: entry.borderBoxSize[0].blockSize,
                  }
                : entry.target.getBoundingClientRect();
            setSize({ width, height });
        });

        observer.observe(el);
        return () => observer.disconnect();
    }, [pages.total]);

    return [ref, size] as const;
}
