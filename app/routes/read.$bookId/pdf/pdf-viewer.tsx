import NewDesktopViewer from "./components/new-desktop-viewer";
import { pageAtom } from "./pdf-atoms";
import { usePinchEffect } from "./utils/usePinchEffect";
import { useSetAtom } from "jotai";
import { PDFParse } from "pdf-parse";
import { useEffect } from "react";
import { pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
// z-index 3 ^
import "react-pdf/dist/Page/TextLayer.css";
import { isMobileAtom } from "~/app-atoms";
import { useVp } from "~/utils/useVp";

PDFParse.setWorker(
    "https://cdn.jsdelivr.net/npm/pdf-parse@latest/dist/pdf-parse/web/pdf.worker.mjs",
);
pdfjs.GlobalWorkerOptions.workerSrc = ` //unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs `;

export function PdfViewer({ pdf }: { pdf: string | Uint8Array }) {
    useVp();
    usePinchEffect();
    const setPages = useSetAtom(pageAtom);

    useEffect(() => {
        return () => {
            setPages({
                current: 0,
                total: 0,
                batch: [0],
                loaded: [0],
            });
        };
    }, []);

    // if (isMobile) {
    //     return <MobileViewer pdf={pdf} />;
    // }

    return <NewDesktopViewer pdf={pdf} />;

    // return <DesktopViewer pdf={pdf} />;
}
