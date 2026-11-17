import { useEffect, useState, type RefObject } from "react";

export function useViewportEdges(ref: RefObject<HTMLElement | null>) {
    const [edges, setEdges] = useState({
        left: false,
        right: false,
    });

    useEffect(() => {
        const element = ref?.current;
        if (!element) return;

        function checkEdges() {
            if (!element) {
                console.log("Checking if edges are touching; element is null.");
                return;
            }

            const rect = element.getBoundingClientRect();

            setEdges({
                left: rect.left <= 0,
                right: rect.right >= window.innerWidth,
            });
        }

        checkEdges();

        const observer = new ResizeObserver(checkEdges);
        observer.observe(element);

        window.addEventListener("resize", checkEdges);
        window.addEventListener("scroll", checkEdges, true);

        return () => {
            observer.disconnect();
            window.removeEventListener("resize", checkEdges);
            window.removeEventListener("scroll", checkEdges, true);
        };
    }, [ref]);

    return edges;
}
