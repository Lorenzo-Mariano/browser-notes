import styles from "./bookmarks.module.scss";
import { useAtomValue } from "jotai";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { api } from "~/api";
import { controlsAtom } from "~/app-atoms";

interface BookmarksProps {
    location: string | number;
    onNavigate: (location: string) => void;
    getLabel: (location: string, index: number) => string;
}

export function Bookmarks({ location, onNavigate, getLabel }: BookmarksProps) {
    const { bookId } = useParams();
    const [showDropdown, setShowDropdown] = useState(false);
    const [bookmarks, setBookmarks] = useState<string[]>([]);
    const controlsState = useAtomValue(controlsAtom);

    const id = Number(bookId!);

    useEffect(() => {
        api.getBookmarks(id).then((res) => {
            setBookmarks(res.bookmarks);
        });
    }, [id]);

    const isBookmarked =
        typeof location === "string" && bookmarks.includes(location);

    async function addBookmark() {
        if (typeof location != "string") {
            console.log("User is adding bookmark but location is a number...");
            return;
        }

        await api.addBookmark(id, location);
        setBookmarks((prev) => [...prev, location]);
    }

    async function removeBookmark(bookmark: string) {
        await api.removeBookmark(id, bookmark);
        setBookmarks((prev) => prev.filter((item) => item !== bookmark));
    }

    return (
        <div className={styles.bookmarks}>
            <button
                className={isBookmarked ? styles.bookmarked : undefined}
                onClick={() => setShowDropdown((prev) => !prev)}
            >
                {isBookmarked ? <BookmarkCheck /> : <Bookmark />}
            </button>

            {!controlsState.hide && showDropdown && (
                <div className={styles.dropdown}>
                    <button onClick={addBookmark} disabled={isBookmarked}>
                        Bookmark current location
                    </button>

                    {bookmarks.map((bookmark, index) => (
                        <div key={bookmark} className={styles.bookmark}>
                            <button onClick={() => onNavigate(bookmark)}>
                                {getLabel(bookmark, index)}
                            </button>

                            <button
                                onClick={() => removeBookmark(bookmark)}
                                aria-label="Remove bookmark"
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
