import styles from "./book-context-menu.module.scss";
import { useEffect } from "react";

type BookContextMenuProps = {
    x: number;
    y: number;
    onEdit: () => void;
    onDelete: () => void;
    onClose: () => void;
};

export function BookContextMenu({
    x,
    y,
    onEdit,
    onDelete,
    onClose,
}: BookContextMenuProps) {
    useEffect(() => {
        function handleClick() {
            onClose();
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose();
            }
        }

        document.addEventListener("click", handleClick);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("click", handleClick);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [onClose]);

    return (
        <div
            className={styles.menu}
            style={{ left: x, top: y }}
            onClick={(event) => event.stopPropagation()}
        >
            {/* <button onClick={onEdit}>Edit</button> */}
            <button onClick={onDelete}>Delete</button>
        </div>
    );
}
