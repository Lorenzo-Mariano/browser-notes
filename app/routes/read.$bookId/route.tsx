import type { Route } from "./+types/route";
import { EpubViewer } from "./epub-viewer";
import { PdfViewer } from "./pdf-viewer";
import styles from "./read.module.scss";
import { api } from "~/api";

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
    try {
        const response = await api.getBook(params.bookId);

        console.log(response);

        if (!response) {
            throw new Error("book might neither be an epub or a pdf");
        }

        return response;
    } catch (error) {
        console.log(error);
        throw error instanceof Error ? error : new Error();
    }
}

export default function Read({ loaderData }: Route.ComponentProps) {
    return (
        <div className={styles.page}>
            {loaderData.mimeType === "application/epub+zip" && (
                <EpubViewer epub={loaderData.epubBuffer as ArrayBuffer} />
            )}

            {loaderData.mimeType === "application/epub+zip; charset=utf-8" && (
                <EpubViewer epub={loaderData.signedUrl as string} />
            )}

            {loaderData.mimeType === "application/pdf" && (
                <PdfViewer
                    buffer={loaderData.pdfBuffer! as Uint8Array<ArrayBuffer>}
                />
            )}

            {loaderData.mimeType === "application/pdf; charset=utf-8" && (
                <PdfViewer url={loaderData.signedUrl!} />
            )}
        </div>
    );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
    return (
        <div className="error">
            <h1>Something went wrong uwuwuwuk</h1>
            <pre>{JSON.stringify(error, null, 2)}</pre>
        </div>
    );
}
