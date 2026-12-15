import { TopBar } from "./components/top-bar";
import { pageAtom, searchAtom } from "./pdf-atoms";
import styles from "./pdf-viewer.module.scss";
import { highlightPattern } from "./utils/func";
import { options } from "./utils/pdf-options";
import { usePinchEffect } from "./utils/usePinchEffect";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { PDFParse } from "pdf-parse";
import { useCallback, useEffect, useRef } from "react";
import { Document, Page, pdfjs, type TextItem } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
// z-index 3 ^
import "react-pdf/dist/Page/TextLayer.css";
import type { DocumentCallback } from "react-pdf/dist/shared/types.js";
import { PuffLoader } from "react-spinners";
import {
    Grid,
    useGridCallbackRef,
    type CellComponentProps,
} from "react-window";
import {
    controlsAtom,
    navbarAtom,
    scaleAtom,
    settingsAtom,
    themeAtom,
    themes,
} from "~/app-atoms";
import { useVp } from "~/utils/useVp";

PDFParse.setWorker(
    "https://cdn.jsdelivr.net/npm/pdf-parse@latest/dist/pdf-parse/web/pdf.worker.mjs",
);
pdfjs.GlobalWorkerOptions.workerSrc = ` //unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs `;

export function PdfViewer({ pdf }: { pdf: string | Uint8Array }) {
    usePinchEffect();
    const setNavbar = useSetAtom(navbarAtom);
    const setControls = useSetAtom(controlsAtom);
    const { vp } = useVp();
    const theme = useAtomValue(themeAtom);
    const { pdfFollowsTheme } = useAtomValue(settingsAtom);
    const [pages, setPages] = useAtom(pageAtom);
    const [grid, setGrid] = useGridCallbackRef(null);

    const observerRef = useRef<IntersectionObserver>(null);

    const loadHandler = useCallback(
        async (pdf: DocumentCallback) => {
            const referencePage = await pdf.getPage(1);
            const { height, width } = referencePage.getViewport({ scale: 1 });

            console.log("Load handler is running. Current page will become 1");

            setPages({
                current: 1,
                total: pdf.numPages,
                height: height,
                width: width,
                loaded: 0,
                batch: [0],
            });
        },
        [setPages],
    );

    useEffect(() => {
        return () => {
            setPages({
                current: 0,
                total: 0,
                batch: [0],
                loaded: 0,
                height: 0,
                width: 0,
            });
        };
    }, [setPages]);

    useEffect(() => {
        if (!pages.total) {
            console.log("Document still suspended; cant attach observer");
            return;
        }

        const pageNodes = document.querySelectorAll("[data-page-number]");

        observerRef.current = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        const el = entry.target as HTMLElement;
                        console.log("Centered page:", el.dataset); // pageNumber: string

                        setPages((prev) => ({
                            ...prev,
                            current: Number(el.dataset.pageNumber),
                        }));
                    }
                }
            },
            { root: document, rootMargin: "-49% -49% -49% -49%" },
        );

        pageNodes.forEach((node) => observerRef.current?.observe(node));

        console.log("Nodes to attach observers to:", pageNodes);

        return () => observerRef.current?.disconnect();
    }, [pages.loaded, pages.total, setPages]); // genio!!

    return (
        <section
            className={styles.viewer}
            {...(pdfFollowsTheme ? { "data-theme": theme } : undefined)}
        >
            <TopBar pdf={pdf} gridRef={grid} />
            <Document
                onClick={() => {
                    if (vp!.width <= 640) {
                        setNavbar((prev) => ({ ...prev, hide: !prev.hide }));
                        setControls((prev) => ({ ...prev, hide: !prev.hide }));
                    }
                }}
                className={styles.document}
                onLoadSuccess={loadHandler}
                options={options}
                file={typeof pdf === "string" ? { url: pdf } : { data: pdf }}
            >
                {pages.total && vp ? (
                    <Grid
                        className={styles.grid}
                        gridRef={setGrid}
                        rowCount={1}
                        columnCount={pages.total}
                        rowHeight={vp.height}
                        columnWidth={(index) => {
                            const spacers =
                                index === 0 || index === pages.total - 1
                                    ? 8
                                    : 8 * 2;

                            if (vp.width <= 640) {
                                return vp.width + spacers;
                            }

                            return (
                                vp.height / (pages.height / pages.width) +
                                spacers
                            );
                        }}
                        cellComponent={PageWrapper}
                        cellProps={{
                            vp,
                            current: pages.current,
                            totalPages: pages.total,
                        }}
                    />
                ) : (
                    <PuffLoader color={themes[theme].text} />
                )}
            </Document>
        </section>
    );
}

function PageWrapper({
    vp,
    totalPages,
    columnIndex,
    ariaAttributes,
    style,
}: CellComponentProps<{
    vp: { height: number; width: number };
    current: number;
    totalPages: number;
}>) {
    const scale = useAtomValue(scaleAtom);
    const search = useAtomValue(searchAtom);
    const { current } = useAtomValue(pageAtom);
    const setPages = useSetAtom(pageAtom);

    // used to be that we pass page, now react-window give
    // columnIndex / rowIndex + 1 to make 1-based
    const page = columnIndex + 1;
    const shouldUpscale = page === current && scale >= 1.25;
    const upscaleFactor = 4;

    const classes = [styles.page, shouldUpscale && styles.upscaled].join(" ");
    const dimensions =
        vp.width <= 640 ? { width: vp.width } : { height: vp.height };

    const highlighter = useCallback(
        (textItem: TextItem) => {
            return highlightPattern(textItem.str, search.query);
        },
        [search],
    );

    function onLoadHandler() {
        setPages((prev) => ({ ...prev, loaded: prev.loaded + 1 }));
    }

    return (
        <div
            {...ariaAttributes}
            style={style}
            id={`page-wrapper-${page}`}
            className={styles.pageWrapper}
        >
            {page != 1 && <div className={styles.spacer}></div>}
            <Page
                customTextRenderer={highlighter}
                onLoadSuccess={onLoadHandler}
                className={classes}
                pageNumber={page}
                scale={shouldUpscale ? upscaleFactor : 1}
                {...dimensions}
            />
            {page === totalPages - 1 && <div className={styles.spacer}></div>}
        </div>
    );
}
