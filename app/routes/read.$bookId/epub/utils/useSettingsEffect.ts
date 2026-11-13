import { fontAtom } from "../epub-atoms";
import { applyFont, applyFontSize } from "./epub-fonts";
import { applyTheme } from "./epub-themes";
import type { Rendition } from "epubjs";
import { useAtomValue } from "jotai";
import { useEffect, type RefObject } from "react";
import { themeAtom } from "~/app-atoms";

export function useSettingsEffect(renditionRef: RefObject<Rendition | null>) {
    const theme = useAtomValue(themeAtom);
    const { family, size } = useAtomValue(fontAtom);

    useEffect(() => {
        const rendition = renditionRef.current;
        if (!rendition) return;

        applyTheme(rendition, theme);
        applyFont(rendition, family);
        applyFontSize(rendition, size);
    }, [theme, family, size]);
}
