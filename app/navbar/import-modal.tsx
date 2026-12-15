import styles from "./import.module.scss";
import { Turnstile } from "./turnstile";
import { useViewportEdges } from "./utils/useViewportEdges";
import { useEffect, useRef, useState } from "react";
import { useFetcher } from "react-router";

export function ImportModal() {
    const fetcher = useFetcher();
    const modalRef = useRef<HTMLDivElement>(null);
    const { left, right } = useViewportEdges(modalRef);
    const isUploading = fetcher.state !== "idle";

    const [token, setToken] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const [attempt, setAttempt] = useState(0);

    // Every response consumes the token, so get a fresh widget for the next try
    useEffect(() => {
        if (fetcher.state === "idle" && fetcher.data) {
            setToken(null);
            setAttempt((n) => n + 1);
        }
    }, [fetcher.state, fetcher.data]);

    return (
        <div
            id="import"
            popover="auto"
            onToggle={(e) => setOpen(e.newState === "open")}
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

                {!fetcher.data?.error && fetcher.data?.message && (
                    <p className={styles.message}>{fetcher.data.message}</p>
                )}

                {fetcher.data?.error && (
                    <p className={styles.error}>{fetcher.data.message}</p>
                )}

                <span>Supported formats: PDF and EPUB</span>

                {open && <Turnstile key={attempt} onToken={setToken} />}

                <input
                    id="import-btn"
                    type="submit"
                    disabled={isUploading || !token}
                    value={isUploading ? "Uploading..." : "Upload books"}
                />
            </fetcher.Form>
        </div>
    );
}
