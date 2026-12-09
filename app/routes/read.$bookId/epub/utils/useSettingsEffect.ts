import { fontAtom } from "../epub-atoms";
import { registerTapToggle } from "./epub-binds";
import { applyFont, applyFontSize } from "./epub-fonts";
import { applyTheme } from "./epub-themes";
import type { Rendition } from "epubjs";
import { useAtomValue, useSetAtom } from "jotai";
import { useEffect, type RefObject } from "react";
import { controlsAtom, isMobileAtom, navbarAtom, themeAtom } from "~/app-atoms";

export function useSettingsEffect(renditionRef: RefObject<Rendition | null>) {
    const theme = useAtomValue(themeAtom);
    const { family, size } = useAtomValue(fontAtom);
    const isMobile = useAtomValue(isMobileAtom);
    const setControlsState = useSetAtom(controlsAtom);
    const setNavbarState = useSetAtom(navbarAtom);

    useEffect(() => {
        const rendition = renditionRef.current;
        if (!rendition) return;

        registerTapToggle(rendition, isMobile, () => {
            console.log("nigg");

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
    }, [renditionRef, theme, family, size, isMobile]);
}
