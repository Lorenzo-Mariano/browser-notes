import { fontAtom, fonts } from "../epub-atoms";
import styles from "./font-picker.module.scss";
import { useAtom, useAtomValue } from "jotai";
import {
    BookType,
    CaseSensitive,
    Check,
    ChevronDown,
    Type,
} from "lucide-react";
import { useState } from "react";
import { controlsAtom } from "~/app-atoms";

export function FontPicker() {
    const [{ family }, setFont] = useAtom(fontAtom);
    const [showDropdown, setShowDropdown] = useState(false);
    const controlsState = useAtomValue(controlsAtom);

    return (
        <div className={styles.fontPicker}>
            <button
                onClick={() => setShowDropdown((prev) => !prev)}
                aria-expanded={showDropdown}
                aria-haspopup="listbox"
            >
                {/* <span className={styles.label}>{family}</span> */}
                <BookType />
                {/* <ChevronDown size={16} /> */}
            </button>

            {!controlsState.hide && showDropdown && (
                <div className={styles.dropdown} role="listbox">
                    {Object.keys(fonts).map((fontFamily) => {
                        const isSelected = fontFamily === family;

                        return (
                            <button
                                key={fontFamily}
                                role="option"
                                aria-selected={isSelected}
                                className={
                                    isSelected ? styles.selected : undefined
                                }
                                style={{ fontFamily }}
                                onClick={() => {
                                    setFont((prev) => ({
                                        ...prev,
                                        family: fontFamily as keyof typeof fonts,
                                    }));
                                    setShowDropdown(false);
                                }}
                            >
                                <span>{fontFamily}</span>

                                {isSelected && <Check size={16} />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
