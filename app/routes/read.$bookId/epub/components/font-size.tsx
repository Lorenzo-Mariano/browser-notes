import { fontAtom } from "../epub-atoms";
import styles from "./font-size.module.scss";
import { useAtom, useAtomValue } from "jotai";
import { ALargeSmall, Check, ChevronDown } from "lucide-react";
import { useState } from "react";
import { controlsAtom } from "~/app-atoms";

const fontSizes = [50, 75, 100, 125, 150, 175, 200];

export function FontSize() {
    const [{ size }, setFont] = useAtom(fontAtom);
    const [showDropdown, setShowDropdown] = useState(false);
    const { hide, blockHiding } = useAtomValue(controlsAtom);

    return (
        <div className={styles.fontSize}>
            <button
                onClick={() => setShowDropdown((prev) => !prev)}
                aria-expanded={showDropdown}
                aria-haspopup="listbox"
            >
                <ALargeSmall />
                {/* <span className={styles.label}>{size}%</span> */}
                {/* <ChevronDown size={16} /> */}
            </button>

            {!hide && showDropdown && (
                <div className={styles.dropdown} role="listbox">
                    {fontSizes.map((fontSize) => {
                        const isSelected = fontSize === size;

                        return (
                            <button
                                key={fontSize}
                                role="option"
                                aria-selected={isSelected}
                                className={
                                    isSelected ? styles.selected : undefined
                                }
                                onClick={() => {
                                    setFont((prev) => ({
                                        ...prev,
                                        size: fontSize,
                                    }));
                                    setShowDropdown(false);
                                }}
                            >
                                <span>{fontSize}%</span>

                                {isSelected && <Check size={16} />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
