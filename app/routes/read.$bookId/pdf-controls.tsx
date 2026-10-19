import styles from "./pdf-viewer.module.scss";
import { Bookmark, NotebookPen, Search, ZoomIn, ZoomOut } from "lucide-react";
import { useState } from "react";
import { useFetcher } from "react-router";

export function Controls(props: {
    spread: number;
    setSpread: React.Dispatch<React.SetStateAction<number>>;
    pageInfo: {
        total: number;
        current: number;
    };
    setPageInfo: React.Dispatch<
        React.SetStateAction<{
            current: number;
            total: number;
        }>
    >;
}) {
    const { Form } = useFetcher();
    const [input, setInput] = useState(String(props.pageInfo.current));

    return (
        <div className={styles.controls}>
            <div className={styles.group}>
                <Search />
                <input type="text" placeholder="Search in this book..." />
            </div>
            <div className={styles.group}>
                <Bookmark />
                <NotebookPen />
                <ZoomIn />
                <ZoomOut />
                <button
                    className={`${styles.spread} ${props.spread === 1 ? styles.selected : ""}`}
                    onClick={() => props.setSpread(1)}
                >
                    sgl
                </button>
                <button
                    className={`${styles.spread} ${props.spread === 2 ? styles.selected : ""}`}
                    onClick={() => props.setSpread(2)}
                >
                    dbl
                </button>
            </div>
            <div className={styles.group}>
                <Form
                    className={styles.pageSelect}
                    onSubmit={(e) => {
                        e.preventDefault();
                        props.setPageInfo((prev) => {
                            return { ...prev, current: parseInt(input) };
                        });
                    }}
                >
                    <span>Jump To: </span>
                    <input
                        className={styles.pageSelect}
                        type="number"
                        min={1}
                        max={props.pageInfo.total}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                    />
                    <span>
                        {" "}
                        Page {props.pageInfo.current} of {props.pageInfo.total}
                    </span>
                </Form>
            </div>
        </div>
    );
}
