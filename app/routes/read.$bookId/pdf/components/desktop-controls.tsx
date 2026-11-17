import { Bookmarks } from "../../components/bookmarks";
import { useIntroduce } from "../../utils/useIntroduce";
import { pageAtom, spreadAtom } from "../pdf-atoms";
import styles from "./desktop-controls.module.scss";
import { PageJump } from "./page-jump";
import { Search } from "./search";
import { useAtom } from "jotai";
import { Lock, LockOpen } from "lucide-react";
import { PDFParse, type TextResult } from "pdf-parse";
import { useEffect, useRef } from "react";
import type { GridImperativeAPI } from "react-window";
import { controlsAtom } from "~/app-atoms";

export function DesktopControls({
    pdf,
    gridRef,
}: {
    pdf: string | Uint8Array;
    gridRef: GridImperativeAPI | null;
}) {
    const [controlsState, setControlsState] = useAtom(controlsAtom);
    const [spread, setSpread] = useAtom(spreadAtom);
    const [pages, setPages] = useAtom(pageAtom);

    useIntroduce();

    // lowk wanna put this in its own hook, return a state instead.
    // i wanna disable the search bar if we don't have text.
    const textRef = useRef<TextResult>(null);
    // useEffect(() => {
    //     let pdfParser: PDFParse | null = null;
    //
    //     async function parseTask() {
    //         if (typeof pdf === "string") {
    //             pdfParser = new PDFParse({ url: pdf });
    //         } else {
    //             pdfParser = new PDFParse({ data: pdf });
    //         }
    //
    //         try {
    //             const text = await pdfParser.getText();
    //             textRef.current = text;
    //         } catch (error) {
    //             console.error("Failed to load or search PDF:", error);
    //         } finally {
    //             await pdfParser.destroy();
    //             pdfParser = null;
    //         }
    //     }
    //
    //     parseTask();
    //
    //     return () => {
    //         textRef.current = null;
    //         if (pdfParser) {
    //             pdfParser.destroy();
    //         }
    //     };
    // }, []);

    return (
        <>
            <div
                className={styles.topTrigger}
                onMouseEnter={() =>
                    setControlsState((prev) => ({ ...prev, hide: false }))
                }
            />
            <div
                className={`${styles.controls} ${controlsState.hide && !controlsState.blockHiding ? styles.hidden : ""}`}
                onMouseLeave={() =>
                    setControlsState((prev) => ({ ...prev, hide: true }))
                }
            >
                <div className={styles.group}>
                    <Search textRef={textRef} />
                </div>

                <div className={styles.group}>
                    <button
                        className={`${styles.spread} ${
                            spread === 1 ? styles.selected : ""
                        }`}
                        onClick={() => setSpread(1)}
                    >
                        sgl
                    </button>

                    <button
                        className={`${styles.spread} ${spread === 2 ? styles.selected : ""}`}
                        onClick={() => setSpread(2)}
                    >
                        dbl
                    </button>
                </div>

                <div className={styles.group}>
                    <PageJump gridRef={gridRef} />
                </div>

                <div className={styles.group}>
                    <Bookmarks
                        location={String(pages.current)}
                        onNavigate={(page) =>
                            setPages((prev) => ({
                                ...prev,
                                current: Number(page),
                            }))
                        }
                        getLabel={(page) => `Page ${page}`}
                    />
                    <button
                        className={
                            controlsState.blockHiding
                                ? styles.locked
                                : undefined
                        }
                        onClick={() =>
                            setControlsState((prev) => ({
                                hide: false,
                                blockHiding: !prev.blockHiding,
                            }))
                        }
                    >
                        {controlsState.blockHiding ? <Lock /> : <LockOpen />}
                    </button>
                </div>
            </div>
        </>
    );
}
