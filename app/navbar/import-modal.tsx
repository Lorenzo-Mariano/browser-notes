import styles from "./navbar.module.scss";
import { useFetcher } from "react-router";

export function ImportModal() {
    const { Form, state, data } = useFetcher();

    return (
        <dialog id="import" popover="auto" className={styles.import}>
            <div className="import-page">
                <Form
                    action="/import"
                    method="POST"
                    encType="multipart/form-data"
                >
                    <h1>upload yo shi</h1>
                    {state != "idle" && <span>Uploading your books...</span>}
                    {data && data.message && <span>{data.message}</span>}
                    <input
                        name="files"
                        type="file"
                        accept=".pdf,.epub"
                        multiple
                        required
                    />
                    <input type="submit" />
                </Form>
            </div>
        </dialog>
    );
}
