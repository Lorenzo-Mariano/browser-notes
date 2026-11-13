import Controls from "./components/controls";
import { cfiAtom, epubProgressAtom, fontAtom, searchAtom } from "./epub-atoms";
import styles from "./epub-viewer.module.scss";
import { applyFont, applyFontSize, registerFonts } from "./utils/epub-fonts";
import { applyTheme, registerThemeStyles } from "./utils/epub-themes";
import { type SearchResult } from "./utils/highlight";
import { useProgressEffect } from "./utils/useProgressEffect";
import { useSearchEffect } from "./utils/useSearchEffect";
import { useSettingsEffect } from "./utils/useSettingsEffect";
import type { Book, Rendition } from "epubjs";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { useRef } from "react";
import { ReactReader } from "react-reader";
import { themeAtom } from "~/app-atoms";

// when the navbar collapses, the doesn't recalculate how
// it should look like

export function EpubViewer({ epub }: { epub: ArrayBuffer | string }) {
    const theme = useAtomValue(themeAtom);
    const { family, size } = useAtomValue(fontAtom);
    const [location, setLocation] = useAtom(cfiAtom);
    const renditionRef = useRef<Rendition | null>(null);
    const prevResults = useRef<SearchResult[]>([]);
    const locationsRef = useRef<Book["locations"] | null>(null);
    const setProgress = useSetAtom(epubProgressAtom);
    const [search, setSearch] = useAtom(searchAtom);

    useSearchEffect({ renditionRef, prevResults });
    useProgressEffect({ epub, locationsRef });
    useSettingsEffect(renditionRef);

    return (
        <section className={styles.epubViewer}>
            <Controls />
            <ReactReader
                url={epub}
                location={location}
                locationChanged={(epubcfi: string) => {
                    console.log(epubcfi, typeof epubcfi);
                    setLocation(epubcfi);

                    const locations = locationsRef.current;

                    if (locations) {
                        const percentage = locations.percentageFromCfi(epubcfi);
                        setProgress(Math.round(percentage * 100));
                        console.log("percentageadjskfsd", percentage);
                    }
                }}
                showToc={false} // i think i'll do it myself
                epubOptions={{
                    // manager: "continuous",
                    // flow: "scrolled",
                    allowScriptedContent: true,
                }}
                searchQuery={search.query}
                onSearchResults={(results) => {
                    console.log(results);

                    setSearch((prev) => ({
                        ...prev,
                        results,
                    }));
                }}
                contextLength={30}
                getRendition={(rendition) => {
                    renditionRef.current = rendition;

                    registerThemeStyles(rendition);
                    applyTheme(rendition, theme);

                    registerFonts(rendition);
                    applyFont(rendition, family);
                    applyFontSize(rendition, size);
                }}
            />
        </section>
    );
}
