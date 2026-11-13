import type { Contents, Rendition } from "epubjs";
import { themes, type Theme } from "~/app-atoms";

// first fully working version.
// Doesn't quite apply the link colors on first load,
// but rerender from changing themes will apply it.
export function registerThemeStyles(rendition: Rendition) {
    rendition.hooks.content.register((contents: Contents) => {
        const document = contents.document;

        let style = document.getElementById(
            "reader-theme",
        ) as HTMLStyleElement | null;

        if (!style) {
            style = document.createElement("style");
            style.id = "reader-theme";
            document.head.appendChild(style);
        }

        style.textContent = `
            a, a:link, a:visited {
                color: var(--reader-link) !important;
                -webkit-text-fill-color: var(--reader-link) !important;
            }

            a:hover, a:focus, a:active {
                color: var(--reader-link) !important;
                -webkit-text-fill-color: var(--reader-link) !important;
                text-decoration: underline !important;
                opacity: 0.8;
            }
        `;
    });
}

export function applyTheme(rendition: Rendition, theme: Theme) {
    const colors = themes[theme];

    rendition.themes.override("color", colors.text);
    rendition.themes.override("background", colors.background);

    rendition.getContents().forEach((contents: Contents) => {
        contents.document.documentElement.style.setProperty(
            "--reader-link",
            colors.link,
        );
    });
}
