import { fontAtom } from "../epub-atoms";
import styles from "./line-height.module.scss";
import { useAtom, useAtomValue } from "jotai";
import { Check, LineHeightIcon } from "lucide-react";
import { useState } from "react";
import { controlsAtom } from "~/app-atoms";

const lineHeights = [1.0, 1.2, 1.4, 1.8, 2.0, 2.4, 3.2];

export function LineHeight() {
    const [{ lineHeight }, setFont] = useAtom(fontAtom);
    const [showDropdown, setShowDropdown] = useState(false);
    const { hide } = useAtomValue(controlsAtom);

    return (
        <div className={styles.lineHeight}>
            <button
                onClick={() => setShowDropdown((prev) => !prev)}
                aria-expanded={showDropdown}
                aria-haspopup="listbox"
                aria-label="Line height"
            >
                <LineHeightIcon />
            </button>

            {!hide && showDropdown && (
                <div className={styles.dropdown} role="listbox">
                    {lineHeights.map((value) => {
                        const isSelected = value === lineHeight;

                        return (
                            <button
                                key={value}
                                role="option"
                                aria-selected={isSelected}
                                className={
                                    isSelected ? styles.selected : undefined
                                }
                                onClick={() => {
                                    setFont((prev) => ({
                                        ...prev,
                                        lineHeight: value,
                                    }));
                                }}
                            >
                                <span>{value.toString()}</span>

                                {isSelected && <Check size={16} />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
