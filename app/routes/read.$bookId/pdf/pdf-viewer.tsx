import { Controls } from "./components/controls";
import { spreadAtom } from "./pdf-atoms";
import styles from "./pdf-viewer.module.scss";
import { genBatch } from "./utils/func";
import { useHighlighting } from "./utils/useHighlighting";
import { usePdfNavigation } from "./utils/usePdfNavigation";
import { useVpHeight } from "./utils/useVpHeight";
import { useAtomValue } from "jotai";
import { PDFParse } from "pdf-parse";
import { Suspense, useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
// z-index 3 ^
import "react-pdf/dist/Page/TextLayer.css";
import { PuffLoader } from "react-spinners";
import { settingsAtom, themeAtom, themes } from "~/app-atoms";

PDFParse.setWorker(
    "https://cdn.jsdelivr.net/npm/pdf-parse@latest/dist/pdf-parse/web/pdf.worker.mjs",
);
pdfjs.GlobalWorkerOptions.workerSrc = ` //unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs `;

export function PdfViewer({ pdf }: { pdf: string | Uint8Array }) {
    const theme = useAtomValue(themeAtom);
    const { pdfFollowsTheme } = useAtomValue(settingsAtom);
    const spread = useAtomValue(spreadAtom);
    const height = useVpHeight();
    const highlightsRenderer = useHighlighting();
    const [pages, setPages] = usePdfNavigation();

    useEffect(() => {
        return () => {
            setPages({
                current: 0,
                total: 0,
                batch: [0],
            });
        };
    }, []);

    return (
        <section
            data-theme={pdfFollowsTheme ? theme : undefined}
            className={styles.viewer}
        >
            <Controls pdf={pdf} />
            <Suspense
                fallback={
                    <div className={styles.loading}>
                        <PuffLoader color={themes[theme].text} />
                    </div>
                }
            >
                <Document
                    className={styles.document}
                    // this runs everytime we load a new batch.
                    onLoadSuccess={(pdf) => {
                        setPages((prev) => ({
                            batch: prev.batch.length
                                ? prev.batch
                                : genBatch(
                                      { current: spread, total: pdf.numPages },
                                      spread,
                                  ),
                            current: prev.current ? prev.current : spread,
                            total: prev.total ? prev.total : pdf.numPages,
                        }));
                    }}
                    options={{
                        disableStream: true,
                        disableAutoFetch: true,
                        wasmUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/wasm/`,
                    }}
                    file={
                        typeof pdf === "string" ? { url: pdf } : { data: pdf }
                    }
                >
                    {pages.batch.map((page) => {
                        return (
                            <Page
                                key={page}
                                pageNumber={page}
                                customTextRenderer={highlightsRenderer}
                                className={
                                    page === pages.current ||
                                    page === pages.current - spread + 1
                                        ? [styles.page]
                                        : [styles.hidden, styles.page]
                                }
                                scale={2}
                                height={height}
                            />
                        );
                    })}
                </Document>
            </Suspense>
        </section>
    );
}
