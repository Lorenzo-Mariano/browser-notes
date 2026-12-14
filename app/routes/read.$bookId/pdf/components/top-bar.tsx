import { Bookmarks } from "../../components/bookmarks";
import { useIntroduce } from "../../utils/useIntroduce";
import { pageAtom } from "../pdf-atoms";
import { PageJump } from "./page-jump";
import { Search } from "./search";
import styles from "./top-bar.module.scss";
import { useAtom, useAtomValue } from "jotai";
import { Lock, LockOpen } from "lucide-react";
import { PDFParse, type TextResult } from "pdf-parse";
import { useEffect, useState } from "react";
import type { GridImperativeAPI } from "react-window";
import { controlsAtom, isMobileAtom, vpAtom } from "~/app-atoms";

export function TopBar({
    pdf,
    gridRef,
}: {
    pdf: string | Uint8Array;
    gridRef: GridImperativeAPI | null;
}) {
    const vp = useAtomValue(vpAtom);
    const isMobile = useAtomValue(isMobileAtom);
    const [controlsState, setControlsState] = useAtom(controlsAtom);
    const [pages, setPages] = useAtom(pageAtom);
    const [text, setText] = useState<TextResult | null>(null);

    // this chops the fetching in half, plus it stops when unmounting
    useEffect(() => {
        const controller = new AbortController();
        let parser: PDFParse | null = null;

        async function getPdfText() {
            try {
                const response = await fetch(pdf as string, {
                    signal: controller.signal,
                });

                if (!response.ok) {
                    throw new Error(`Failed to fetch PDF: ${response.status}`);
                }

                const buffer = await response.arrayBuffer();

                if (controller.signal.aborted) return;

                parser = new PDFParse({ data: buffer });

                const result = await parser.getText();

                if (!controller.signal.aborted) {
                    setText(result);
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    console.error("Failed to load or parse PDF:", error);
                }
            } finally {
                await parser?.destroy();
            }
        }

        getPdfText();

        return () => {
            controller.abort();
            void parser?.destroy();
        };
    }, [pdf, setText]);

    return (
        <>
            <div
                className={styles.topTrigger}
                onMouseEnter={() =>
                    !isMobile &&
                    setControlsState((prev) => ({ ...prev, hide: false }))
                }
            />
            <div
                className={`${styles.topBar} ${controlsState.hide && !controlsState.blockHiding ? styles.hidden : ""}`}
                onMouseLeave={() =>
                    setControlsState((prev) => ({ ...prev, hide: true }))
                }
            >
                <Search gridRef={gridRef} text={text} />
                <PageJump gridRef={gridRef} />
                <Bookmarks
                    location={String(pages.current)}
                    onNavigate={(page) => {
                        setPages((prev) => ({
                            ...prev,
                            current: Number(page),
                        }));

                        gridRef?.scrollToColumn({
                            index: Number(page) - 1,
                            align: "center",
                            behavior: "smooth",
                        });
                    }}
                    getLabel={(page) => `Page ${page}`}
                />
                <button
                    className={
                        controlsState.blockHiding ? styles.locked : undefined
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
        </>
    );
}
