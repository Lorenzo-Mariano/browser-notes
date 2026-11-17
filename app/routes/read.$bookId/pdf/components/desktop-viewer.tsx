import { pageAtom, spreadAtom } from "../pdf-atoms";
import { genBatch } from "../utils/func";
import { useHighlighting } from "../utils/useHighlighting";
import { usePdfNavigation } from "../utils/usePdfNavigation";
import { DesktopControls } from "./desktop-controls";
import styles from "./desktop-viewer.module.scss";
import { useAtom, useAtomValue } from "jotai";
import { Suspense, useState } from "react";
import { Document, Page, pdfjs, type PageProps } from "react-pdf";
import { PuffLoader } from "react-spinners";
import { isMobileAtom, settingsAtom, themeAtom, themes } from "~/app-atoms";
import { useVp } from "~/utils/useVp";

const options = {
    disableStream: true,
    disableAutoFetch: true,
    wasmUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/wasm/`,
};

export function DesktopViewer({ pdf }: { pdf: string | Uint8Array }) {
    usePdfNavigation();
    const [pages, setPages] = useAtom(pageAtom);
    const { pdfFollowsTheme } = useAtomValue(settingsAtom);
    const spread = useAtomValue(spreadAtom);
    const { vp } = useVp();
    const highlightsRenderer = useHighlighting();
    const isMobile = useAtomValue(isMobileAtom);
    const theme = useAtomValue(themeAtom);

    return (
        <section
            data-theme={pdfFollowsTheme ? theme : ""}
            className={styles.viewer}
        >
            <DesktopControls pdf={pdf} />
            <Suspense
                fallback={<DocumentFallback color={themes[theme].text} />}
            >
                <Document
                    className={
                        isMobile
                            ? `${styles.document} ${styles.mobile}`
                            : styles.document
                    }
                    // this runs everytime we load a new batch.
                    onLoadSuccess={(pdf) => {
                        setPages((prev) => ({
                            batch: prev.batch.length
                                ? prev.batch
                                : genBatch(
                                      {
                                          current: spread,
                                          total: pdf.numPages,
                                      },
                                      spread,
                                  ),
                            current: prev.current ? prev.current : spread,
                            total: prev.total ? prev.total : pdf.numPages,
                        }));
                    }}
                    options={options}
                    file={
                        typeof pdf === "string" ? { url: pdf } : { data: pdf }
                    }
                >
                    <button
                        onClick={() =>
                            setPages((prev) => ({
                                ...prev,
                                current: Math.max(
                                    spread,
                                    prev.current - spread,
                                ),
                            }))
                        }
                    />

                    {pages.batch.map((page) => {
                        const classes = isMobile
                            ? styles.page
                            : page === pages.current ||
                                page === pages.current - spread + 1
                              ? [styles.page]
                              : [styles.hidden, styles.page].join(" ");

                        return (
                            <Page
                                key={page}
                                pageNumber={page}
                                customTextRenderer={highlightsRenderer}
                                className={classes}
                                scale={2}
                                {...(isMobile
                                    ? { width: vp!.width, height: undefined }
                                    : { height: vp?.height, width: undefined })}
                            />
                        );
                    })}

                    <button
                        onClick={() =>
                            setPages((prev) => ({
                                ...prev,
                                current: Math.min(
                                    prev.total,
                                    prev.current + spread,
                                ),
                            }))
                        }
                    />
                </Document>
            </Suspense>
        </section>
    );
}

function DocumentFallback({ color }: { color: string }) {
    console.log("Document falling back");

    return (
        <div className={styles.loading}>
            <PuffLoader color={color} />
        </div>
    );
}

function PageFallback({ color }: { color: string }) {
    console.log("Page falling back");

    return (
        <div className={styles.loading}>
            <PuffLoader color={color} />
        </div>
    );
}
