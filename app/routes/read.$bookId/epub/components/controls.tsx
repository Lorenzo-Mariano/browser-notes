import { Bookmarks } from "../../components/bookmarks";
import { useIntroduce } from "../../utils/useIntroduce";
import { cfiAtom, epubProgressAtom } from "../epub-atoms";
import styles from "./controls.module.scss";
import { FontPicker } from "./font-picker";
import { FontSize } from "./font-size";
import { SearchBar } from "./search-bar";
import { useAtom, useAtomValue } from "jotai";
import { Lock, LockOpen } from "lucide-react";
import { controlsAtom } from "~/app-atoms";

export default function Controls() {
    const [{ hide, blockHiding }, setControlsState] = useAtom(controlsAtom);
    const [location, setLocation] = useAtom(cfiAtom);
    const progress = useAtomValue(epubProgressAtom);

    useIntroduce();

    return (
        <>
            <div
                className={styles.topTrigger}
                onMouseEnter={() => {
                    setControlsState((prev) => ({ ...prev, hide: false }));
                }}
            />
            <div
                className={`${styles.controls} ${hide && !blockHiding ? styles.hidden : undefined}`}
                onMouseLeave={() => {
                    setControlsState((prev) => ({ ...prev, hide: true }));
                }}
                onMouseEnter={() => {
                    setControlsState((prev) => ({ ...prev, hide: false }));
                }}
            >
                <SearchBar />
                <span>{progress}%</span>
                <div className={styles.group}>
                    <FontPicker />
                    <FontSize />
                </div>
                <div className={styles.group}>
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
                </div>
            </div>
        </>
    );
}
