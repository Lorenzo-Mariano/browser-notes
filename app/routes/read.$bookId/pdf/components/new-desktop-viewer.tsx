import { pageAtom } from "../pdf-atoms";
import { options } from "../utils/pdf-options";
import { useElementSize } from "../utils/useElementSize";
import { DesktopControls } from "./desktop-controls";
import styles from "./new-desktop-viewer.module.scss";
import { useAtom, useAtomValue } from "jotai";
import {
    Suspense,
    useCallback,
    useEffect,
    useRef,
    useTransition,
    type ComponentProps,
} from "react";
import { Document, Page } from "react-pdf";
import type { DocumentCallback } from "react-pdf/dist/shared/types.js";
import {
    Grid,
    List,
    useGridCallbackRef,
    useGridRef,
    type CellComponentProps,
} from "react-window";
import { scaleAtom, settingsAtom, themeAtom, vpAtom } from "~/app-atoms";

type ViewerProps = {
    pdf: string | Uint8Array;
};

// getting warnings for a "large number of updates inside startTransition" when I
// change current page (in an effect) or load a new set of pages (also effect).
// edit: i found out that it comes from the IntersectionObserver callback. unavoidable,
// it seems.

// TODO: Focus on virtualization. This way, page jumping actualyl becomes real easy,
// since those slots are elements, and you can always scroll them into view.
// The PDF must first load, then we can set the referencePageSize. This will be used
// to determine the size of each slot in our viewport:
// (height: vp.height, width: grow proportinately with height) & vice-versa if mobile

// ignore this, its for the future
// crucial hooks / functions to make this than work
// way to identify focused page (needed i think for page jumping) (update: added 'crosshair')
// way to upscale specific page (upscale; found it, specific page; notyet)
// way to hide / unrender / virtualize pages
// way to append / prepend pages.loaded
// what would page jumping be like then? epiphany: html elements all have .scrollIntoView() method.

export default function NewDesktopViewer({ pdf }: ViewerProps) {
    const vp = useAtomValue(vpAtom);
    // const scale = useAtomValue(scaleAtom);
    const theme = useAtomValue(themeAtom);
    const { pdfFollowsTheme } = useAtomValue(settingsAtom);
    const [pages, setPages] = useAtom(pageAtom);
    const [isPending, startTransition] = useTransition();
    const [grid, setGrid] = useGridCallbackRef(null);
    // const [referencePageRef, referencePageSize] = useElementSize(); // justrealized this could be edited such that: render page 1, remember dimensions, unmount it. or not idk

    // const documentRef = useRef<HTMLDivElement>(null);
    // const observerRef = useRef<IntersectionObserver>(null);

    const loadHandler = useCallback(
        async (pdf: DocumentCallback) => {
            const firstPages = Array.from(
                { length: Math.min(pdf.numPages, 10) },
                (_value, i) => i + 1,
            );

            // console.log(
            //     "In loadHandler:",
            //     document.querySelectorAll("[data-page-number]"),
            // );

            const referencePage = await pdf.getPage(1);
            const { height, width } = referencePage.getViewport({ scale: 1 });

            // If not a transition, I won't have access to all my page
            // nodes to observe, for some reason.
            startTransition(() => {
                console.log(
                    "Load handler is running. Current page will become 1",
                );

                setPages({
                    current: 1,
                    total: pdf.numPages,
                    height: height,
                    width: width,
                    loaded: firstPages,
                    batch: [0],
                });
            });
        },
        [setPages],
    );

    // useEffect(() => {
    //     const alphaPage = pages.loaded.at(0);
    //     const omegaPage = pages.loaded.at(-1);
    //
    //     // Nothing loaded yet
    //     if (alphaPage === undefined || omegaPage === undefined) return;
    //
    //     const threshold = 4;
    //     let before: number[] = [];
    //     let next: number[] = [];
    //
    //     // Append: within 2 pages of the end of what's rendered
    //     if (omegaPage < pages.total && pages.current >= omegaPage - threshold) {
    //         console.log(
    //             `Page ${pages.current} in threshold ${threshold}; appending. Omega page: ${omegaPage}`,
    //         );
    //
    //         const count = Math.min(5, pages.total - omegaPage);
    //         next = Array.from({ length: count }, (_, i) => omegaPage + i + 1);
    //     }
    //
    //     // Prepend: within 2 pages of the start of what's rendered
    //     if (alphaPage > 1 && pages.current <= alphaPage + threshold) {
    //         console.log(
    //             `Page ${pages.current} in threshold ${threshold}; prepending. Alpha page: ${alphaPage}`,
    //         );
    //
    //         const count = Math.min(5, alphaPage - 1);
    //         before = Array.from(
    //             { length: count },
    //             (_, i) => alphaPage - count + i,
    //         );
    //     }
    //
    //     // no op if nothing before or after current page
    //     if (before.length === 0 && next.length === 0) return;
    //
    //     startTransition(() => {
    //         setPages((prev) => {
    //             return {
    //                 ...prev,
    //                 loaded: [...before, ...prev.loaded, ...next],
    //             };
    //         });
    //     });
    // }, [pages, setPages]);

    // useEffect(() => {
    //     if (!documentRef.current) {
    //         console.log("No doc ref; cant attach observer");
    //         return;
    //     }
    //
    //     const pageNodes = document.querySelectorAll("[data-page-number]");
    //
    //     observerRef.current = new IntersectionObserver(
    //         (entries) => {
    //             for (const entry of entries) {
    //                 if (entry.isIntersecting) {
    //                     const el = entry.target as HTMLElement;
    //                     console.log("Centered page:", el.dataset); // pageNumber: string
    //
    //                     startTransition(() => {
    //                         setPages((prev) => ({
    //                             ...prev,
    //                             current: Number(el.dataset.pageNumber),
    //                         }));
    //                     });
    //                 }
    //             }
    //         },
    //         { root: document, rootMargin: "-49% -49% -49% -49%" },
    //     );
    //
    //     pageNodes.forEach((node) => observerRef.current?.observe(node));
    //
    //     console.log("Nodes to attach observers to:", pageNodes);
    //
    //     return () => observerRef.current?.disconnect();
    // }, [pages.loaded.length, setPages]);

    // console.log("referencePageSize:", referencePageSize);

    if (!vp) {
        return;
    }

    return (
        <section
            className={styles.viewer}
            {...(pdfFollowsTheme ? { "data-theme": theme } : undefined)}
        >
            <DesktopControls pdf={pdf} gridRef={grid} />
            {/* <Suspense fallback={<DocumentFallback />}> */}
            <Document
                // inputRef={documentRef}
                className={styles.document}
                onLoadSuccess={loadHandler}
                options={options}
                file={typeof pdf === "string" ? { url: pdf } : { data: pdf }}
            >
                {
                    // num of unloaded pages * pageWidth + (1rem * (num of unloaded pages - 1))
                }

                {pages.total && (
                    <Grid
                        className={styles.grid}
                        gridRef={setGrid}
                        cellComponent={PageWrapper}
                        cellProps={{
                            height: vp.height,
                            current: pages.current,
                            total: pages.total,
                        }}
                        rowCount={1}
                        columnCount={pages.total}
                        rowHeight={vp.height}
                        columnWidth={vp.height / (pages.height / pages.width)}
                    />
                )}
            </Document>
            {/* </Suspense> */}
        </section>
    );
}

// function PageWrapper({ page }: CellComponentProps<{ page: number }>) {
function PageWrapper({
    height,
    columnIndex,
    ariaAttributes,
    style,
}: CellComponentProps<{ height: number; current: number; total: number }>) {
    const { current } = useAtomValue(pageAtom);
    const scale = useAtomValue(scaleAtom);

    // used to be that we pass page, now react-window give
    // columnIndex / rowIndex + 1 to make 1-based
    const page = columnIndex + 1;
    // const shouldUpscale = page === current && scale >= 1.5;

    return (
        <div {...ariaAttributes} style={style}>
            <Page
                className={styles.page}
                pageNumber={page}
                height={height}
                // scale={shouldUpscale ? 3 : 1}
                scale={1}
            />
        </div>
    );
}

// last left off
// function PageWrapper({
//     ref,
//     page,
//     scale,
//     zoom,
// }: ComponentProps<"div"> & { page: number; scale?: number; zoom?: number }) {
//     const vp = useAtomValue(vpAtom);
//     if (!vp) return;
//
//     const { width, height } = vp;
//
//     return (
//         <div ref={ref} style={{ zoom: zoom }} className={styles.pageWrapper}>
//             <Page
//                 className={styles.page}
//                 pageNumber={page}
//                 scale={scale}
//                 {...(width <= 640 ? { width } : { height })}
//             />
//         </div>
//     );
// }

function PendingPage() {
    return (
        // <div className={styles.pending}>
        <div>
            <h1>Pending</h1>
        </div>
    );
}

function CenterLine(props: ComponentProps<"div">) {
    return <div id="vertical" className={styles.centerLine} {...props}></div>;
}

function DocumentFallback() {
    console.log("Document falling back.");

    return (
        <div className={[styles.document, styles.loading].join(" ")}>
            <h1>Loading Document.</h1>
        </div>
    );
}

function PageFallback() {
    console.log("Page falling back.");

    return (
        <div className={[styles.page, styles.loading].join(" ")}>
            <h1>Loading Page.</h1>
        </div>
    );
}

// <Suspense fallback={<PageFallback />}>
//               pages.loaded.map((page, index) => {
//               const shouldUpscale =
//                   page === pages.current && scale >= 1.5;
//               return (
//                   <PageWrapper
//                       key={page}
//                       // doesn't have to be one, just take a page to render
//                       {...(index === 1
//                           ? { ref: referencePageRef }
//                           : undefined)}
//                       page={page}
//                       scale={shouldUpscale ? 3 : 1}
//                       zoom={shouldUpscale ? 1 / 3 : 1}
//                   />
//               );
//           })
//     {isPending && <PendingPage />}
// </Suspense>
