import type { Match } from "./utils/func";
import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

// gonna just deprecate batch as I move to a x-scrolling
// layout on desktop, and vertical on mobile.
export const pageAtom = atom({
    current: 0,
    total: 0,
    height: 0,
    width: 0,
    batch: [0],
    // loaded: [0],
    loaded: 0,
});

export const searchAtom = atom<{
    query: string;
    matches: Match[];
    focused: number | null;
}>({
    query: "",
    matches: [],
    focused: null,
});

export const matchesAtom = atom(
    (get) => get(searchAtom).matches,
    (_, set, update: Match[]) => {
        set(searchAtom, (searchAtom) => {
            return {
                ...searchAtom,
                matches: update,
            };
        });
    },
);

export const selectedSearchResultAtom = atom((get) => get(searchAtom).focused);

export const searchQueryAtom = atom(
    (get) => get(searchAtom).query,
    (_, set, input: string) =>
        set(searchAtom, (searchAtom) => {
            return {
                ...searchAtom,
                query: input,
            };
        }),
);

export const spreadAtom = atomWithStorage("spread", 2);
