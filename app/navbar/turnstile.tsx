import { useEffect, useRef } from "react";

const SITE_KEY = "0x4AAAAAAGwa_-FB8Zow5H7E";

type TurnstileApi = {
    render: (
        container: HTMLElement,
        options: Record<string, unknown>,
    ) => string;
    remove: (widgetId: string) => void;
    reset: (widgetId?: string) => void;
};

declare global {
    interface Window {
        turnstile?: TurnstileApi;
    }
}

// Renders the widget when mounted and removes it when unmounted. Inside a
// <form>, Turnstile also injects a hidden input named "cf-turnstile-response",
// so the token is included in the FormData automatically.
//
// A token is single-use. To get a fresh one, remount this component
// (change its `key`).
export function Turnstile({
    onToken,
}: {
    onToken: (token: string | null) => void;
}) {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let widgetId: string | undefined;
        let timer: ReturnType<typeof setInterval> | undefined;

        const mount = () => {
            // The script is async, so window.turnstile may not exist yet.
            if (widgetId || !window.turnstile) return;

            widgetId = window.turnstile.render(container, {
                sitekey: SITE_KEY,
                theme: "auto",
                size: "flexible",
                callback: (token: string) => onToken(token),
                "expired-callback": () => onToken(null),
                "error-callback": () => onToken(null),
            });

            if (timer) clearInterval(timer);
        };

        mount();
        if (!widgetId) timer = setInterval(mount, 100);

        return () => {
            if (timer) clearInterval(timer);
            if (widgetId) window.turnstile?.remove(widgetId);
        };
    }, [onToken]);

    return <div ref={containerRef} />;
}
