import { pageAtom, spreadAtom } from "../pdf-atoms";
import styles from "./page-jump.module.scss";
import { useAtom, useAtomValue } from "jotai";
import { useEffect, useRef, useState } from "react";
import { useFetcher } from "react-router";
import type { GridImperativeAPI } from "react-window";

export function PageJump({ gridRef }: { gridRef: GridImperativeAPI | null }) {
    // OK I JUST LEARNED SOMETHING...
    // BECAUSE THIS IS A CUSTOM HOOK BUT NOT A CONTEXT,
    // THIS IS CAUSING US TO FLIP 2X THE SPREAD. OKAY.
    // const { pages, setPages } = usePdfNavigation();
    const [pages, setPages] = useAtom(pageAtom);
    const [jumping, setJumping] = useState(false);
    const [jump, setJump] = useState(String(pages.current));
    const { Form } = useFetcher();
    const jumpInput = useRef<HTMLInputElement>(null);
    const spread = useAtomValue(spreadAtom);

    useEffect(() => {
        if (jumping) {
            jumpInput.current?.focus();
        }
    }, [jumping]);

    return (
        <Form
            className={styles.form}
            onSubmit={() => {
                gridRef?.scrollToColumn({
                    index: parseInt(jump) - 1,
                    behavior: "smooth",
                    align: "center",
                });

                // setPages((prev) => ({
                //     ...prev,
                //     loaded: [parseInt(jump)],
                //     // current: parseInt(jump),
                // }))

                // setPages((prev) => ({
                //     ...prev,
                //     current: Math.max(spread, parseInt(jump)),
                // }))
            }}
        >
            {jumping ? (
                <input
                    ref={jumpInput}
                    type="number"
                    value={jump}
                    onChange={(e) => setJump(e.target.value)}
                    onBlur={() => setJumping(false)}
                    onKeyDown={(e) =>
                        e.key === "Escape" ? e.currentTarget.blur() : null
                    }
                    style={{
                        width: `${Math.max(pages.total.toString().length, 1)}ch`,
                    }}
                />
            ) : (
                <input
                    readOnly
                    value={pages.current}
                    onFocus={(e) => {
                        setJumping(true);
                        setJump(String(pages.current));
                        e.currentTarget.blur();
                    }}
                    style={{
                        width: `${Math.max(pages.total.toString().length, 1)}ch`,
                    }}
                />
            )}
            <span>of {pages.total}</span>
        </Form>
    );
}
