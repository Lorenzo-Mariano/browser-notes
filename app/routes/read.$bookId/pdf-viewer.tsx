import { themes } from "./epub-viewer";
import { Controls } from "./pdf-controls";
import styles from "./pdf-viewer.module.scss";
import { Suspense, useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { PuffLoader } from "react-spinners";
import { useTheme } from "~/use-theme";

pdfjs.GlobalWorkerOptions.workerSrc = ` //unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs `;

// wanna add search next...
// potential problem is that I am only streaming the PDF...
// ig just implement it simply; get the whole PDF, use *that one
// to search through the stuff... return page data of result

export function PdfViewer({
    buffer,
    url,
}: {
    buffer?: Uint8Array;
    url?: string;
}) {
    const { theme } = useTheme();
    const [spread, setSpread] = useState<number>(2);
    const [vh, setVh] = useState(900);
    const [pageInfo, setPageInfo] = useState({
        current: spread,
        total: spread,
    });

    function resizePage() {
        if (visualViewport) {
            console.log(visualViewport.height);
            setVh(visualViewport.height);
        }
    }

    useEffect(() => {
        function changePage(event: KeyboardEvent) {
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

        window.addEventListener("resize", resizePage);
        window.addEventListener("keyup", changePage);

        return () => {
            window.removeEventListener("resize", resizePage);
            window.removeEventListener("keyup", changePage);
        };
    }, [vh, spread]);

    return (
        // it should be optional for this to follow the theme
        <section data-theme={theme} className={styles.viewer}>
            <Controls
                {...{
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
                    onLoadProgress={({ total, loaded }) =>
                        console.log(
                            "total:",
                            total,
                            "loaded:",
                            loaded,
                            "percentage:",
                            (loaded / total) * 100,
                            "%",
                        )
                    }
                    options={{
                        disableStream: true,
                        disableAutoFetch: true,
                        wasmUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/wasm/`,
                    }}
                    file={{
                        data: buffer,
                        url: url,
                    }}
                >
                    {Array.from(
                        { length: spread },
                        (_, i) => pageInfo.current - i,
                    )
                        .filter((page) => page >= 1)
                        .reverse()
                        .map((page) => (
                            <Page
                                key={page}
                                scale={2}
                                height={vh}
                                className={styles.page}
                                pageNumber={page}
                            />
                        ))}
                </Document>
            </Suspense>
        </section>
    );
}

function BlankPage(props: { height: number }) {
    return (
        <div className="blank-page" style={{ height: props.height }}>
            <p></p>
        </div>
    );
}
