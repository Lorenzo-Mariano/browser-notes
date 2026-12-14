import type { SearchResult } from "./utils/highlight";
import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

export const cfiAtom = atom<string | number>(0);

export const fontAtom = atomWithStorage<{
    family: FontFamily;
    size: number;
    weight: number;
    lineHeight: number;
}>("font", {
    family: "PT Sans",
    size: 100,
    weight: 400,
    lineHeight: 1.2,
});

export const fonts = {
    "PT Mono": {
        family: "PT Mono",
        variants: [
            {
                weight: 400,
                style: "normal",
                src: "/fonts/PT_Mono/PTMono-Regular.ttf",
            },
        ],
    },
    "PT Sans": {
        family: "PT Sans",
        variants: [
            {
                weight: 400,
                style: "normal",
                src: "/fonts/PT_Sans/PTSans-Regular.ttf",
            },
            {
                weight: 700,
                style: "normal",
                src: "/fonts/PT_Sans/PTSans-Bold.ttf",
            },
            {
                weight: 400,
                style: "italic",
                src: "/fonts/PT_Sans/PTSans-Italic.ttf",
            },
            {
                weight: 700,
                style: "italic",
                src: "/fonts/PT_Sans/PTSans-BoldItalic.ttf",
            },
        ],
    },
    "PT Serif": {
        family: "PT Serif",
        variants: [
            {
                weight: 400,
                style: "normal",
                src: "/fonts/PT_Serif/PTSerif-Regular.ttf",
            },
            {
                weight: 700,
                style: "normal",
                src: "/fonts/PT_Serif/PTSerif-Bold.ttf",
            },
            {
                weight: 400,
                style: "italic",
                src: "/fonts/PT_Serif/PTSerif-Italic.ttf",
            },
            {
                weight: 700,
                style: "italic",
                src: "/fonts/PT_Serif/PTSerif-BoldItalic.ttf",
            },
        ],
    },
} as const;

export type FontFamily = keyof typeof fonts;

export const searchAtom = atom<{
    query: string;
    results: SearchResult[];
    currentIndex: number;
}>({
    query: "",
    results: [],
    currentIndex: 0,
});

export const epubProgressAtom = atom(0);
