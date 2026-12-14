import { Bookmarks } from "../../components/bookmarks";
import { useIntroduce } from "../../utils/useIntroduce";
import { cfiAtom, epubProgressAtom } from "../epub-atoms";
import { FontPicker } from "./font-picker";
import { FontSize } from "./font-size";
import { FontWeight } from "./font-weight";
import { LineHeight } from "./line-height";
import { SearchBar } from "./search-bar";
import styles from "./top-bar.module.scss";
import { useAtom, useAtomValue } from "jotai";
import { Lock, LockOpen } from "lucide-react";
import { useState } from "react";
import { controlsAtom } from "~/app-atoms";

export default function TopBar() {
    const [{ hide, blockHiding }, setControlsState] = useAtom(controlsAtom);
    const [location, setLocation] = useAtom(cfiAtom);
    const progress = useAtomValue(epubProgressAtom);
    const [isSearching, setIsSearching] = useState(false);

    return (
        <>
            <div
                className={styles.topTrigger}
                onMouseEnter={() => {
                    setControlsState((prev) => ({ ...prev, hide: false }));
                }}
            />
            <div
                className={`${styles.topBar} ${hide && !blockHiding ? styles.hidden : undefined}`}
                onMouseLeave={() => {
                    if (!blockHiding) {
                        setControlsState((prev) => ({ ...prev, hide: true }));
                    }
                }}
                onMouseEnter={() => {
                    setControlsState((prev) => ({ ...prev, hide: false }));
                }}
            >
                <SearchBar
                    isSearching={isSearching}
                    onSearchHandler={() => {
                        setIsSearching((prev) => !prev);
                    }}
                />
                {!isSearching && (
                    <>
                        <span>{progress}%</span>
                        <FontPicker />
                        <FontWeight />
                        <FontSize />
                        <LineHeight />
                        <Bookmarks
                            location={location}
                            onNavigate={(cfi) => {
                                setLocation(cfi);
                            }}
                            getLabel={(_, index) => `Bookmark ${index + 1}`}
                        />
                        <button
                            className={blockHiding ? styles.locked : undefined}
                            onClick={() =>
                                setControlsState((prev) => ({
                                    hide: false,
                                    blockHiding: !prev.blockHiding,
                                }))
                            }
                        >
                            {blockHiding ? <Lock /> : <LockOpen />}
                        </button>
                    </>
                )}
            </div>
        </>
    );
}
