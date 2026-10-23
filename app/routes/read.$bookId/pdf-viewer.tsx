import { themes } from "./epub-viewer";
import { Controls } from "./pdf-controls";
import styles from "./pdf-viewer.module.scss";
import { PDFParse } from "pdf-parse";
import { Suspense, useCallback, useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { PuffLoader } from "react-spinners";
import { useTheme } from "~/use-theme";

PDFParse.setWorker(
    "https://cdn.jsdelivr.net/npm/pdf-parse@latest/dist/pdf-parse/web/pdf.worker.mjs",
);
pdfjs.GlobalWorkerOptions.workerSrc = ` //unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs `;

export type SelectedMatch = {
    page: number;
    snippet: string;
};

function escapeRegExp(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlightPattern(text: string, pattern: string) {
    if (!pattern) {
        return text;
    }

    const regex = new RegExp(`(${escapeRegExp(pattern)})`, "gi");

    return text.replace(regex, (value) => `<mark>${value}</mark>`);
}

export function PdfViewer({ pdf }: { pdf: string | Uint8Array }) {
    const { theme } = useTheme();
    const [searchStr, setSearchStr] = useState<string>("");
    const [spread, setSpread] = useState<number>(2);
    const [vh, setVh] = useState(900);
    const [selectedMatch, setSelectedMatch] = useState<SelectedMatch | null>(
        null,
    );
    const [batchNum, setBatchNum] = useState<number>(1);
    const [pageInfo, setPageInfo] = useState({
        current: spread,
        total: spread,
    });

    const genBatch = useCallback(
        (batchNum: number, batchSize = 20) => {
            const start = (batchNum - 1) * batchSize + 1;
            return Array.from(
                { length: batchSize },
                (_, i) => start + i,
            ).filter((page) => page <= pageInfo.total);
        },
        [batchNum, pageInfo],
    );

    const currentBatch = genBatch(batchNum);

    const customTextRenderer = useCallback(
        (textItem: { str: string; pageNumber: number; itemIndex: number }) => {
            if (!selectedMatch) {
                return textItem.str;
            }

            if (textItem.pageNumber !== selectedMatch.page) {
                return textItem.str;
            }

            return highlightPattern(textItem.str, searchStr);
        },
        [selectedMatch, searchStr],
    );

    // should prob in called back also lol
    function changePage(event: KeyboardEvent) {
        const target = event.target;

        const isEditable =
            target instanceof HTMLInputElement ||
            target instanceof HTMLTextAreaElement ||
            target instanceof HTMLSelectElement ||
            (target instanceof HTMLElement && target.isContentEditable);

        if (isEditable) {
            return;
        }

        if (event.code === "ArrowRight") {
            setPageInfo((prev) => ({
                ...prev,
                current: Math.min(prev.total, prev.current + spread),
            }));
        }

        if (event.code === "ArrowLeft") {
            setPageInfo((prev) => ({
                ...prev,
                current: Math.max(spread, prev.current - spread),
            }));
        }
    }

    useEffect(() => {
        let timeoutId: number | undefined;

        function resizePage() {
            if (!visualViewport) {
                return;
            }

            window.clearTimeout(timeoutId);

            timeoutId = window.setTimeout(() => {
                setVh(visualViewport!.height);
            }, 50);
        }

        window.addEventListener("resize", resizePage);
        window.addEventListener("keyup", changePage);

        if (pageInfo.current === 1 && spread > 1) {
            setPageInfo((prev) => {
                return {
                    ...prev,
                    current: prev.current + (spread - 1),
                };
            });
        }

        if (pageInfo.current > currentBatch[currentBatch.length - 1]) {
            setBatchNum((batch) => batch + 1);
        }

        return () => {
            window.removeEventListener("resize", resizePage);
            window.removeEventListener("keyup", changePage);
        };
    }, [spread, pageInfo]);

    return (
        // it should be optional for this to follow the theme
        <section data-theme={theme} className={styles.viewer}>
            <Controls
                {...{
                    pdf,
                    selectedMatch,
                    setSelectedMatch,
                    searchStr,
                    setSearchStr,
                    spread,
                    setSpread,
                    pageInfo,
                    setPageInfo,
                }}
            />
            <Suspense
                fallback={
                    <div className={styles.loading}>
                        <PuffLoader color={themes[theme].text} />
                    </div>
                }
            >
                <Document
                    className={styles.document}
                    onLoadSuccess={(pdf) => {
                        visualViewport && setVh(visualViewport.height);
                        setPageInfo((prev) => ({
                            ...prev,
                            total: pdf.numPages,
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
                    {currentBatch.map((page) => (
                        <Page
                            key={page}
                            pageNumber={page}
                            customTextRenderer={customTextRenderer}
                            className={
                                page === pageInfo.current ||
                                page === pageInfo.current - spread + 1
                                    ? [styles.page]
                                    : [styles.hidden, styles.page]
                            }
                            scale={2}
                            height={vh}
                        />
                    ))}
                </Document>
            </Suspense>
        </section>
    );
}
