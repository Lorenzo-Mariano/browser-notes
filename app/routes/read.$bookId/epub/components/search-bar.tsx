import { SearchResults } from "../../components/search-results";
import { searchAtom } from "../epub-atoms";
import styles from "./search-bar.module.scss";
import { useSetAtom } from "jotai";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export function SearchBar({
    isSearching,
    onSearchHandler,
}: {
    isSearching: boolean;
    onSearchHandler: () => void;
}) {
    const setSearch = useSetAtom(searchAtom);
    const [input, setInput] = useState("");
    const [showModal, setShowModal] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        rootRef.current = document.querySelector("#modal-root");
    }, []);

    function enterSearch() {
        setShowModal(true);

        setSearch((prev) => ({
            ...prev,
            query: input,
        }));
    }

    return (
        <div className={`${styles.search} ${isSearching && styles.searching}`}>
            <button onClick={onSearchHandler}>
                <Search size={18} />
            </button>
            {isSearching && (
                <input
                    type="text"
                    onKeyDown={(e) => e.key === "Enter" && enterSearch()}
                    placeholder="Search this book..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                />
            )}
            {showModal &&
                rootRef.current &&
                createPortal(
                    <SearchResults
                        onClose={() => setShowModal(false)}
                        gridRef={null}
                    />,
                    rootRef.current,
                )}
        </div>
    );
}
