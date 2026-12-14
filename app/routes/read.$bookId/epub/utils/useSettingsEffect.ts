import { fontAtom } from "../epub-atoms";
import { registerTapToggle } from "./epub-binds";
import {
    applyFont,
    applyFontSize,
    applyFontWeight,
    applyLineHeight,
} from "./epub-text";
import { applyTheme } from "./epub-themes";
import type { Rendition } from "epubjs";
import { useAtomValue, useSetAtom } from "jotai";
import { useEffect, type RefObject } from "react";
import { controlsAtom, navbarAtom, themeAtom } from "~/app-atoms";

export function useSettingsEffect(renditionRef: RefObject<Rendition | null>) {
    const theme = useAtomValue(themeAtom);
    const { family, size, lineHeight, weight } = useAtomValue(fontAtom);
    const setControlsState = useSetAtom(controlsAtom);
    const setNavbarState = useSetAtom(navbarAtom);

    useEffect(() => {
        const rendition = renditionRef.current;
        if (!rendition) return;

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

        applyTheme(rendition, theme);
        applyFont(rendition, family);
        applyFontSize(rendition, size);
        applyFontWeight(rendition, weight);
        applyLineHeight(rendition, lineHeight);
    }, [
        renditionRef,
        theme,
        family,
        size,
        weight,
        lineHeight,
        setControlsState,
        setNavbarState,
    ]);
}
