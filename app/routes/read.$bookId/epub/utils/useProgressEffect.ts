import { epubProgressAtom } from "../epub-atoms";
import ePub, { type Book } from "epubjs";
import { useSetAtom } from "jotai";
import { useEffect, type RefObject } from "react";

export function useProgressEffect({
    epub,
    locationsRef,
}: {
    epub: ArrayBuffer | string;
    locationsRef: RefObject<Book["locations"] | null>;
}) {
    const setProgress = useSetAtom(epubProgressAtom);

    useEffect(() => {
        let book: ReturnType<typeof ePub>;
        let cancelled = false;

        async function generateLocations() {
            book = ePub(epub);

            await book.ready;
            await book.locations.generate(1000);

            if (cancelled) return;

            locationsRef.current = book.locations;
        }

        generateLocations();

        return () => {
            cancelled = true;
            locationsRef.current = null;
            setProgress(0);
            book?.destroy();
        };
    }, [epub, locationsRef, setProgress]);
}
