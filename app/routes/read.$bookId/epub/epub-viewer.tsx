import TopBar from "./components/top-bar";
import { cfiAtom, epubProgressAtom, fontAtom, searchAtom } from "./epub-atoms";
import styles from "./epub-viewer.module.scss";
import { registerTapToggle } from "./utils/epub-binds";
import {
    applyFont,
    applyFontSize,
    applyFontWeight,
    applyLineHeight,
    registerFonts,
} from "./utils/epub-text";
import { applyTheme, registerThemeStyles } from "./utils/epub-themes";
import { type SearchResult } from "./utils/highlight";
import { useProgressEffect } from "./utils/useProgressEffect";
import { useSearchEffect } from "./utils/useSearchEffect";
import { useSettingsEffect } from "./utils/useSettingsEffect";
import type { Book, Rendition } from "epubjs";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { useRef } from "react";
import { ReactReader, ReactReaderStyle } from "react-reader";
import { controlsAtom, navbarAtom, themeAtom } from "~/app-atoms";

export function EpubViewer({ epub }: { epub: ArrayBuffer | string }) {
    const theme = useAtomValue(themeAtom);
    const { family, size, lineHeight, weight } = useAtomValue(fontAtom);
    const [location, setLocation] = useAtom(cfiAtom);
    const renditionRef = useRef<Rendition | null>(null);
    const prevResultsRef = useRef<SearchResult[]>([]);
    const locationsRef = useRef<Book["locations"] | null>(null);
    const setProgress = useSetAtom(epubProgressAtom);
    const [search, setSearch] = useAtom(searchAtom);
    const setControlsState = useSetAtom(controlsAtom);
    const setNavbarState = useSetAtom(navbarAtom);

    useSearchEffect({ renditionRef, prevResults: prevResultsRef });
    useProgressEffect({ epub, locationsRef });
    useSettingsEffect(renditionRef);

    return (
        <section className={styles.epubViewer}>
            <TopBar />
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
                // swipeable={true}
                showToc={false} // i think i'll do it myself
                epubOptions={{
                    manager: "continuous",
                    flow: "scrolled",
                    allowScriptedContent: true,
                }}
                readerStyles={{
                    ...ReactReaderStyle,

                    arrow: {
                        ...ReactReaderStyle.arrow,
                        display: "none",
                    },

                    reader: {
                        ...ReactReaderStyle.reader,
                        top: 0,
                        bottom: 0,
                        left: 0,
                        right: 0,
                    },

                    titleArea: {
                        ...ReactReaderStyle.titleArea,
                        left: 0,
                        right: 0,
                    },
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
                    console.log(lineHeight, "lineHeight kfjdkfjdkjkk");

                    renditionRef.current = rendition;

                    rendition.themes.default({
                        body: {
                            padding: "12px !important", // we could make this dynamic but thats for later ig
                            margin: "0 !important",
                        },
                    });

                    registerTapToggle(rendition, () => {
                        setControlsState((prev) => ({
                            ...prev,
                            hide: !prev.hide,
                        }));
                        setNavbarState((prev) => ({
                            ...prev,
                            hide: !prev.hide,
                        }));
                    });

                    registerThemeStyles(rendition);
                    applyTheme(rendition, theme);

                    registerFonts(rendition);
                    applyFont(rendition, family);
                    applyFontSize(rendition, size);
                    applyFontWeight(rendition, weight);
                    applyLineHeight(rendition, lineHeight);
                }}
            />
        </section>
    );
}
