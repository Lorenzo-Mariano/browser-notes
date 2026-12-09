import { cfiAtom, searchAtom } from "../epub-atoms";
import styles from "./search-results.module.scss";
import { useAtom, useSetAtom } from "jotai";

export function SearchResults({ onClose }: { onClose: () => void }) {
    const [search, setSearch] = useAtom(searchAtom);
    const setLocation = useSetAtom(cfiAtom);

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
                {search.results.length ? (
                    <ul>
                        {search.results.map((match, i) => (
                            <li key={match.cfi}>
                                <button
                                    onClick={() => {
                                        setSearch((prev) => ({
                                            ...prev,
                                            currentIndex: i,
                                        }));
                                        setLocation(match.cfi);
                                    }}
                                >
                                    {match.excerpt}
                                </button>
                            </li>
                        ))}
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
