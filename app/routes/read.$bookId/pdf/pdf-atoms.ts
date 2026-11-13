import type { Match } from "./utils/func";
import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

export const pageAtom = atom({
    current: 0,
    total: 0,
    batch: [0],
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
