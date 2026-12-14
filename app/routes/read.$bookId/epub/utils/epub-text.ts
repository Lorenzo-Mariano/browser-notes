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
    rendition.themes.font(`"${font}"`);
}

export function applyFontSize(rendition: Rendition, fontSize: number) {
    rendition.themes.fontSize(`${fontSize}%`);
}

export function applyFontWeight(rendition: Rendition, fontWeight: number) {
    rendition.themes.override("font-weight", fontWeight.toString());
}

export function applyLineHeight(rendition: Rendition, lineHeight: number) {
    rendition.themes.override("line-height", lineHeight.toString());
}
