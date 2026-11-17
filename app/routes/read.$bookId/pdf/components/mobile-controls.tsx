import { Bookmarks } from "../../components/bookmarks";
import { pageAtom } from "../pdf-atoms";
import styles from "./mobile-controls.module.scss";
import { PageJump } from "./page-jump";
import { Search } from "./search";
import { useAtom, useAtomValue } from "jotai";
import { PDFParse, type TextResult } from "pdf-parse";
import { useEffect, useRef } from "react";
import { navbarAtom } from "~/app-atoms";

export default function MobileControls({ pdf }: { pdf: string | Uint8Array }) {
    const [pages, setPages] = useAtom(pageAtom);
    const { hide } = useAtomValue(navbarAtom);

    const classes = hide
        ? [styles.controls, styles.hidden].join(" ")
        : styles.controls;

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
        <div className={classes}>
            <Search textRef={textRef} />
            <PageJump />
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
        </div>
    );
}
