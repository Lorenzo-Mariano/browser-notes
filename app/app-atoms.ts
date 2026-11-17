import type { JwtPayload } from "./api";
import { atom, useAtom } from "jotai";
import { atomWithStorage } from "jotai/utils";

export const userAtom = atom<JwtPayload | null>(null);

export const themeAtom = atomWithStorage<Theme>("theme", "tokyo-night");

export const themeNames = [
    "light",
    "solarized-light",
    "dark",
    "gruvbox",
    "nord",
    "tokyo-night",
    "everforest",
] as const;

export const settingsAtom = atomWithStorage("settings", {
    epubAllowScripts: false,
    pdfFollowsTheme: true,
});

export type Theme = (typeof themeNames)[number];

// make sure to keep this in sync with themes in app.scss
export const themes: Record<
    Theme,
    { text: string; background: string; link: string }
> = {
    light: {
        text: "#171717",
        background: "#fafafa",
        link: "#262626",
    },
    dark: {
        text: "#f4f4f5",
        background: "#18181b",
        link: "#60a5fa",
    },
    "solarized-light": {
        text: "#073642",
        background: "#fdf6e3",
        link: "#268bd2",
    },
    gruvbox: {
        text: "#ebdbb2",
        background: "#282828",
        link: "#fabd2f",
    },
    nord: {
        text: "#eceff4",
        background: "#2e3440",
        link: "#88c0d0",
    },
    "tokyo-night": {
        text: "#c0caf5",
        background: "#1a1b26",
        link: "#7aa2f7",
    },
    everforest: {
        text: "#d3c6aa",
        background: "#2d353b",
        link: "#a7c080",
    },
};

export const navbarAtom = atom<{ hide: boolean; blockHiding: boolean }>({
    hide: false,
    blockHiding: false,
});

export const controlsAtom = atom({
    hide: true,
    // fundamentally, if anything is 'in use' (focused) inside
    // the controls, block, onBlur, back to false.
    // in other words, below state indicates if anything is focused
    // inside the controls bar.
    blockHiding: false,
});

export const scaleAtom = atom(0);

export const vpAtom = atom<{
    height: number;
    width: number;
}>();

export const isMobileAtom = atom(false);
