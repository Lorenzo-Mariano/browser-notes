import styles from "./import.module.scss";
import { useFetcher } from "react-router";

export function ImportModal() {
    const { Form, state, data } = useFetcher();
    const isUploading = state !== "idle";

    return (
        <div id="import" popover="auto" className={styles.import}>
            <Form action="/import" method="POST" encType="multipart/form-data">
                <header>
                    <h2>Import books</h2>
                    <p>Upload your books to your library.</p>
                </header>

                <div>
                    <input
                        id="book-files"
                        name="files"
                        type="file"
                        accept=".pdf,.epub"
                        multiple
                        required
                    />
                    {data?.message && (
                        <p className={styles.message}>{data.message}</p>
                    )}
                </div>
                <span>Supported formats: PDF and EPUB</span>

                <input
                    id="import-btn"
                    type="submit"
                    disabled={isUploading}
                    value={isUploading ? "Uploading..." : "Upload books"}
                />
            </Form>
        </div>
    );
}
