import { pageAtom } from "../pdf-atoms";
import { useHighlighting } from "../utils/useHighlighting";
// import { useMobilePages } from "../utils/useMobilePages";
import MobileControls from "./mobile-controls";
import styles from "./mobile-viewer.module.scss";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { PuffLoader } from "react-spinners";
import { navbarAtom, settingsAtom, themeAtom, themes } from "~/app-atoms";
import { useVp } from "~/utils/useVp";

const options = {
    disableStream: true,
    disableAutoFetch: true,
    // pretty sure this causes a delay in being able to load images.
    // need to store our own bundle and provide it instantly
    wasmUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/wasm/`,
};

// also maybe we can just parse the text of the pdf
// once the user presses search. PDF parse wants the
// whole pdf so when we unmount immediately after loading,
// the streaming doesn't stop

export default function MobileViewer({ pdf }: { pdf: string | Uint8Array }) {
    const theme = useAtomValue(themeAtom);
    const { pdfFollowsTheme } = useAtomValue(settingsAtom);
    const { vp } = useVp();
    const setNavbar = useSetAtom(navbarAtom);
    const lastPageRef = useRef<HTMLDivElement | null>(null);
    const [pages, setPages] = useAtom(pageAtom);

    const file = useMemo(
        () => (typeof pdf === "string" ? { url: pdf } : { data: pdf.slice() }),
        [pdf],
    );

    useEffect(() => {
        const lastPage = lastPageRef.current;

        if (!lastPage || !pages.total || pages.batch >= pages.total) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    observer.disconnect();

                    startTransition(() => {
                        setPageCount((prev) =>
                            Math.min(prev + PAGE_INCREMENT, numPages),
                        );
                    });
                }
            },
            {
                threshold: 0,
            },
        );

        observer.observe(lastPage);

        return () => observer.disconnect();
    }, [pageCount, numPages]);

    return (
        <section
            data-theme={pdfFollowsTheme ? theme : ""}
            className={styles.viewer}
            ref={containerRef}
        >
            <MobileControls pdf={pdf} />
            <Suspense
                fallback={
                    <div className={styles.loading}>
                        <PuffLoader color={themes[theme].text} />
                    </div>
                }
            >
                <Document
                    onClick={() =>
                        setNavbar((prev) => ({ ...prev, hide: !prev.hide }))
                    }
                    className={`${styles.document} ${styles.mobile}`}
                    // this runs everytime we load a new batch.
                    onLoadSuccess={onDocumentLoadSuccess}
                    options={options}
                    file={file}
                ></Document>
            </Suspense>
        </section>
    );
}

// {pages.total &&
//     Array.from(
//         { length: pages.current },
//         (value, index) => index + 1,
//     ).map((value) => (
//         <div
//             key={value}
//             ref={
//                 value === pages.current
//                     ? bottomPage
//                     : undefined
//             }
//         >
//             <Page pageNumber={value} width={vp?.width} />
//         </div>
//     ))}
