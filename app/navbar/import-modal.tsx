import styles from "./import.module.scss";
import { useViewportEdges } from "./utils/useViewportEdges";
import { useRef } from "react";
import { useFetcher } from "react-router";

export function ImportModal() {
    const fetcher = useFetcher();
    const modalRef = useRef<HTMLDivElement>(null);
    const { left, right } = useViewportEdges(modalRef);
    const isUploading = fetcher.state !== "idle";

    return (
        <div
            id="import"
            popover="auto"
            className={styles.import}
            ref={modalRef}
            data-touching-left={left}
            data-touching-right={right}
        >
            <fetcher.Form
                action="/import"
                method="POST"
                encType="multipart/form-data"
            >
                <header>
                    <h2>Import books</h2>
                    <p>Upload your books to your library.</p>
                </header>

                <input
                    id="book-files"
                    name="files"
                    type="file"
                    accept=".pdf,.epub"
                    multiple
                    required
                />

                {fetcher.data?.message && (
                    <p className={styles.message}>{fetcher.data.message}</p>
                )}

                {fetcher.data?.error && (
                    <p className={styles.error}>{fetcher.data.message}</p>
                )}

                <span>Supported formats: PDF and EPUB</span>

                <input
                    id="import-btn"
                    type="submit"
                    disabled={isUploading}
                    value={isUploading ? "Uploading..." : "Upload books"}
                />
            </fetcher.Form>
        </div>
    );
}
