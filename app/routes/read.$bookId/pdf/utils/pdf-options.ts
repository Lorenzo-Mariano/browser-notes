import { pdfjs } from "react-pdf";

export const options = {
    disableStream: true,
    disableAutoFetch: true,
    wasmUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/wasm/`,
};
