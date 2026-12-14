import { cfiAtom, searchAtom as epubSearchAtom } from "../epub/epub-atoms";
import type { SearchResult } from "../epub/utils/highlight";
import { pageAtom, searchAtom as pdfSearchAtom } from "../pdf/pdf-atoms";
import type { Match } from "../pdf/utils/func";
import styles from "./search-results.module.scss";
import { useAtom, useSetAtom } from "jotai";
import type { GridImperativeAPI } from "react-window";

type SearchResultsProps = {
    onClose: () => void;
    gridRef: GridImperativeAPI | null;
};

export function SearchResults({ onClose, gridRef }: SearchResultsProps) {
    const [epub, setEpub] = useAtom(epubSearchAtom);
    const [pdf, setPdf] = useAtom(pdfSearchAtom);
    const setEpubCfi = useSetAtom(cfiAtom);
    const setPdfPage = useSetAtom(pageAtom);

    const bookType = gridRef ? "pdf" : "epub";

    const matches = bookType === "pdf" ? pdf.matches : epub.results;

    function jumpPdfPage(match: Match, i: number) {
        if (!gridRef) {
            throw new Error(
                "Jumping somewhere in the PDF, but gridRef is somehow null?!",
            );
        }

        setPdf((prev) => ({
            ...prev,
            focused: i,
        }));
        setPdfPage((prev) => {
            return {
                ...prev,
                current: match.page,
            };
        });

        gridRef.scrollToColumn({
            index: match.page - 1,
            align: "center",
            behavior: "smooth",
        });
    }

    function setEpubPage(match: SearchResult, i: number) {
        setEpub((prev) => ({
            ...prev,
            currentIndex: i,
        }));
        setEpubCfi(match.cfi);
    }

    return (
        <div
            className={styles.modalShadow}
            id="matches"
            onClick={(e) => (e.target === e.currentTarget ? onClose() : null)}
        >
            <div className={styles.modal}>
                <header>
                    <h2>Search Results</h2>
                    <hr />
                </header>
                {matches.length ? (
                    <ul>
                        {" "}
                        {matches.map((match, i) => {
                            const isEpub = "cfi" in match;

                            const key = isEpub
                                ? match.cfi
                                : `${match.page}-${i}`;
                            const excerpt = isEpub
                                ? match.excerpt
                                : match.snippet;
                            const onClick = () =>
                                isEpub
                                    ? setEpubPage(match, i)
                                    : jumpPdfPage(match, i);

                            return (
                                <li key={key}>
                                    <button onClick={onClick}>{excerpt}</button>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <div>
                        <span>No results found.</span>
                    </div>
                )}
            </div>
        </div>
    );
}
