import type { Contents, Rendition } from "epubjs";

export function registerTapToggle(rendition: Rendition, onToggle: () => void) {
    rendition.hooks.content.register((contents: Contents) => {
        contents.document.addEventListener("click", () => {
            const isMobile = 640 >= contents.document.body.clientWidth;

            if (!isMobile) return;

            const selection = contents.window.getSelection();

            if (selection && !selection.isCollapsed) return;

            onToggle();
        });
    });
}
