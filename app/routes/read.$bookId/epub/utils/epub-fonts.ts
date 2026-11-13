import { type FontFamily, fonts } from "../epub-atoms";
import type { Contents, Rendition } from "epubjs";

export function registerFonts(rendition: Rendition) {
    rendition.hooks.content.register((contents: Contents) => {
        const document = contents.window.document;

        const style = document.createElement("style");

        const fontFaces = Object.values(fonts)
            .flatMap(({ family, variants }) =>
                variants.map(
                    ({ weight, style, src }) => `
                    @font-face {
                        font-family: "${family}";
                        src: url("${src}") format("truetype");
                        font-weight: ${weight};
                        font-style: ${style};
                    }
                `,
                ),
            )
            .join("\n");

        style.textContent = fontFaces;
        document.head.appendChild(style);
    });
}

export function applyFont(rendition: Rendition, font: FontFamily) {
    rendition.themes.override("font-family", `"${font}"`);
}

export function applyFontSize(rendition: Rendition, fontSize: number) {
    rendition.themes.fontSize(`${fontSize}%`);
}
