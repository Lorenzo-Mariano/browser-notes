import { cfiAtom, searchAtom } from "../epub-atoms";
import styles from "./search-bar.module.scss";
import { SearchResults } from "./search-results";
import { useAtom } from "jotai";
import { Search } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";

export function SearchBar() {
    const [search, setSearch] = useAtom(searchAtom);
    const [input, setInput] = useState("");
    const [showModal, setShowModal] = useState(false);

    function enterSearch() {
        setShowModal(true);

        setSearch((prev) => ({
            ...prev,
            query: input,
        }));
    }

    return (
        <div className={styles.search}>
            <button onClick={enterSearch}>
                <Search size={18} />
            </button>
            <input
                type="text"
                onKeyDown={(e) => e.key === "Enter" && enterSearch()}
                placeholder="Search in this book..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
            />

            {showModal &&
                createPortal(
                    <SearchResults onClose={() => setShowModal(false)} />,
                    document.getElementById("modal-root")!,
                )}
        </div>
    );
}
