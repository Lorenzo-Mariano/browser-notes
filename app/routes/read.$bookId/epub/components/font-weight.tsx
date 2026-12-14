import { fontAtom, fonts } from "../epub-atoms";
import styles from "./font-weight.module.scss";
import { useAtom, useAtomValue } from "jotai";
import { BookType, Check, TypeOutline } from "lucide-react";
import { useState } from "react";
import { controlsAtom } from "~/app-atoms";

const fontWeights = [100, 200, 300, 400, 500, 600, 700, 800, 900];

export function FontWeight() {
    const [{ weight }, setFont] = useAtom(fontAtom);
    const [showDropdown, setShowDropdown] = useState(false);
    const controlsState = useAtomValue(controlsAtom);

    return (
        <div className={styles.fontWeight}>
            <button
                onClick={() => setShowDropdown((prev) => !prev)}
                aria-expanded={showDropdown}
                aria-haspopup="listbox"
            >
                <TypeOutline />
            </button>

            {!controlsState.hide && showDropdown && (
                <div className={styles.dropdown} role="listbox">
                    {fontWeights.map((fontWeight) => {
                        const isSelected = fontWeight === weight;

                        return (
                            <button
                                key={fontWeight}
                                role="option"
                                aria-selected={isSelected}
                                className={
                                    isSelected ? styles.selected : undefined
                                }
                                onClick={() => {
                                    setFont((prev) => ({
                                        ...prev,
                                        weight: fontWeight,
                                    }));
                                    setShowDropdown(false);
                                }}
                            >
                                <span>{fontWeight}</span>

                                {isSelected && <Check size={16} />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
