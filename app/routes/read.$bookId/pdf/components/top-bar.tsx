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

    useEffect(() => {
        let cancelled = false;

        const parser = new PDFParse(
            typeof pdf === "string" ? { url: pdf } : { data: pdf },
        );

        (async () => {
            try {
                const result = await parser.getText();
                if (!cancelled) setText(result);
            } catch (error) {
                if (!cancelled) {
                    console.error("Failed to load or parse PDF:", error);
                }
            } finally {
                await parser.destroy();
            }
        })();

        return () => {
            cancelled = true;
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
                    !isMobile &&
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
