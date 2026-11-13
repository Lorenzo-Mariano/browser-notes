import { pageAtom } from "../pdf-atoms";
import styles from "./page-jump.module.scss";
import { useAtom } from "jotai";
import { useEffect, useRef, useState } from "react";
import { useFetcher } from "react-router";

export function PageJump() {
    // OK I JUST LEARNED SOMETHING...
    // BECAUSE THIS IS A CUSTOM HOOK BUT NOT A CONTEXT,
    // THIS IS CAUSING US TO FLIP 2X THE SPREAD. OKAY.
    // const { pages, setPages } = usePdfNavigation();
    const [pages, setPages] = useAtom(pageAtom);
    const [jumping, setJumping] = useState(false);
    const [jump, setJump] = useState(String(pages.current));
    const { Form } = useFetcher();
    const jumpInput = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (jumping) {
            jumpInput.current?.focus();
        }
    }, [jumping]);

    return (
        <Form
            className={styles.form}
            onSubmit={() =>
                setPages((prev) => ({
                    ...prev,
                    current: parseInt(jump),
                }))
            }
        >
            {jumping ? (
                <input
                    ref={jumpInput}
                    type="number"
                    defaultValue={pages.current}
                    onChange={(e) => setJump(e.target.value)}
                    onBlur={() => setJumping(false)}
                    onKeyDown={(e) =>
                        e.key === "Escape" ? e.currentTarget.blur() : null
                    }
                />
            ) : (
                <input
                    readOnly
                    value={pages.current}
                    onFocus={(e) => {
                        setJumping(true);
                        e.currentTarget.blur();
                    }}
                />
            )}
            <span>of {pages.total}</span>
        </Form>
    );
}
