import styles from "./epub-viewer.module.scss";
import { type Rendition } from "epubjs";
import { useEffect, useRef, useState } from "react";
import { ReactReader } from "react-reader";
import { useTheme } from "~/use-theme";

export const themes: Record<string, { text: string; background: string }> = {
    light: {
        text: "#171717",
        background: "#ffffff",
    },
    "solarized-light": {
        text: "#073642",
        background: "#fdf6e3",
    },
    gruvbox: {
        text: "#ebdbb2",
        background: "#282828",
    },
    nord: {
        text: "#eceff4",
        background: "#2e3440",
    },
    "tokyo-night": {
        text: "#c0caf5",
        background: "#1a1b26",
    },
};

export function EpubViewer({ epub }: { epub: ArrayBuffer | string }) {
    const { theme } = useTheme();
    const [location, setLocation] = useState<string | number>(0);
    const renditionRef = useRef<Rendition | null>(null);

    useEffect(() => {
        const rendition = renditionRef.current;
        if (!rendition) return;

        const colors = themes[theme];

        rendition.themes.override("color", colors.text);
        rendition.themes.override("background", colors.background);
    }, [theme]);

    return (
        <section className={styles.epubViewer}>
            <ReactReader
                url={epub}
                location={location}
                locationChanged={(epubcfi: string) => setLocation(epubcfi)}
                showToc={false}
                epubOptions={{
                    allowScriptedContent: true,
                }}
                getRendition={(rendition) => {
                    renditionRef.current = rendition;

                    const colors = themes[theme];
                    rendition.themes.override("color", colors.text);
                    rendition.themes.override("background", colors.background);
                }}
            />
        </section>
    );
}
