import type { Route } from "./+types/route";
import { EpubViewer } from "./epub/epub-viewer";
import { PdfViewer } from "./pdf/pdf-viewer";
import styles from "./read.module.scss";
import { useAtomValue } from "jotai";
import { Link } from "react-router";
import { api } from "~/api";
import { navbarAtom } from "~/app-atoms";

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
    try {
        const response = await api.getBook(params.bookId);
        return response;
    } catch (error) {
        console.log(error);
        return null;
    }
}

export default function Read(routeProps: Route.ComponentProps) {
    const { hide } = useAtomValue(navbarAtom);

    return (
        <div id="page" className={`${styles.page} ${hide && styles.expand}`}>
            <RenderViewer {...routeProps} />
        </div>
    );
}

function RenderViewer({ loaderData }: Route.ComponentProps) {
    switch (loaderData?.mimeType) {
        case "application/epub+zip":
            return <EpubViewer epub={loaderData.epubBuffer as ArrayBuffer} />;

        case "application/epub+zip; charset=utf-8":
            return <EpubViewer epub={loaderData.signedUrl as string} />;

        case "application/pdf":
            return (
                <PdfViewer
                    pdf={loaderData.pdfBuffer! as Uint8Array<ArrayBuffer>}
                />
            );

        case "application/pdf; charset=utf-8":
            return <PdfViewer pdf={loaderData.signedUrl!} />;

        default:
            return (
                <div className={styles.noBook}>
                    <div className={styles.message}>
                        <h1>Sorry, there is no such book.</h1>
                        <p>
                            {"We couldn't find any book with that ID, "}
                            <Link to="/">Go Back?</Link>
                        </p>
                    </div>
                </div>
            );
    }
}
