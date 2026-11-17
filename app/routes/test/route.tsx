import type { Route } from "./+types/route";
import styles from "./test.module.scss";
import { Suspense, useState, useTransition, useEffect, useRef } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { api } from "~/api";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const height = window.visualViewport?.height;

const options = {
    disableStream: true,
    disableAutoFetch: true,
    wasmUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/wasm/`,
};

const INITIAL_PAGES = 10;
const PAGE_INCREMENT = 5;

export async function clientLoader() {
    return await api.getBook("10");
}

export default function Test({ loaderData: bookUrl }: Route.ComponentProps) {
    const [numPages, setNumPages] = useState<number | null>(null);
    const [pageCount, setPageCount] = useState(INITIAL_PAGES);

    const lastPageRef = useRef<HTMLDivElement | null>(null);

    const [isPending, startTransition] = useTransition();

    function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
        startTransition(() => {
            setNumPages(numPages);
            setPageCount(Math.min(INITIAL_PAGES, numPages));
        });
    }

    useEffect(() => {
        const lastPage = lastPageRef.current;

        if (!lastPage || !numPages || pageCount >= numPages) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    observer.disconnect();

                    startTransition(() => {
                        setPageCount((prev) =>
                            Math.min(prev + PAGE_INCREMENT, numPages),
                        );
                    });
                }
            },
            {
                threshold: 0,
            },
        );

        observer.observe(lastPage);

        return () => observer.disconnect();
    }, [pageCount, numPages]);

    return (
        <div className={styles.page}>
            <Suspense fallback={<div>Loading PDF...</div>}>
                <Document
                    file={{
                        url: String(bookUrl?.signedUrl),
                    }}
                    options={options}
                    onLoadSuccess={onDocumentLoadSuccess}
                >
                    {/* <div className="pages"> */}
                    {numPages &&
                        Array.from({ length: pageCount }, (_, index) => (
                            <div
                                key={index + 1}
                                ref={
                                    index + 1 === pageCount ? lastPageRef : null
                                }
                            >
                                <Page pageNumber={index + 1} height={height} />
                            </div>
                        ))}
                    {/* </div> */}
                </Document>
            </Suspense>
        </div>
    );
}
