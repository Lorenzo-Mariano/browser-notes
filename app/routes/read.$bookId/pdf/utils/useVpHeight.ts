import { useEffect, useState } from "react";

export function useVpHeight() {
    const [height, setHeight] = useState(900);

    useEffect(() => {
        let timeoutId: number;

        function handleResize() {
            clearTimeout(timeoutId);

            timeoutId = window.setTimeout(() => {
                setHeight(window.visualViewport?.height ?? 900);
            }, 50);
        }

        handleResize();
        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
            clearTimeout(timeoutId);
        };
    }, []);

    return height;
}
