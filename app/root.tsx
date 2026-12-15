import type { Route } from "./+types/root";
import { api } from "./api";
import {
    isMobileAtom,
    navbarAtom,
    themeAtom,
    themes,
    userAtom,
} from "./app-atoms";
import "./app.scss";
import { NavBar } from "./navbar/navbar";
import styles from "./root.module.scss";
import { useAtomValue, useSetAtom, type ExtractAtomValue } from "jotai";
import { useEffect } from "react";
import {
    isRouteErrorResponse,
    Links,
    Meta,
    Outlet,
    redirect,
    Scripts,
    ScrollRestoration,
    useLocation,
    useNavigate,
} from "react-router";
import { PuffLoader } from "react-spinners";

export const links: Route.LinksFunction = () => [
    { rel: "preconnect", href: "https://fonts.googleapis.com" },
    {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
    },
    {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Raleway:ital,wght@0,100..900;1,100..900&display=swap",
    },
    {
        rel: "preconnect",
        href: "https://challenges.cloudflare.com",
    },
];

export function Layout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <head>
                <meta charSet="utf-8" />
                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1"
                />
                <Meta />
                <Links />
                <script
                    src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
                    async
                    defer
                ></script>
            </head>
            <body>
                {children}
                <ScrollRestoration />
                <Scripts />
            </body>
        </html>
    );
}

const publicPaths = new Set(["/", "/login", "/signup"]);

export const authMiddleware: Route.ClientMiddlewareFunction = async (
    { request },
    next,
) => {
    console.log("Handling this req:", request);

    const { pathname } = new URL(request.url);

    if (publicPaths.has(pathname)) {
        console.log("User is in public route, will not check JWT presence");
        return next();
    }

    const authenticated = await api.me();

    if (!authenticated) {
        throw redirect("/");
    }

    return next();
};

export const clientMiddleware: Route.ClientMiddlewareFunction[] = [
    authMiddleware,
];

export async function clientLoader() {
    const session = await api.me();
    return session;
}

export default function Root({ loaderData: user }: Route.ComponentProps) {
    const setUser = useSetAtom(userAtom);

    useEffect(() => {
        setUser(user);
    }, [user, setUser]);

    return <App />;
}

function App() {
    const theme = useAtomValue(themeAtom);

    return (
        <main
            className={styles.app}
            {...(theme ? { "data-theme": theme } : undefined)}
        >
            <div id="modal-root" />
            <Trigger />
            <NavBar />
            <Outlet />
        </main>
    );
}

function Trigger() {
    const isMobile = useAtomValue(isMobileAtom);
    const { pathname } = useLocation();
    const isReading = pathname.startsWith("/read/");
    const setNavbar = useSetAtom(navbarAtom);

    type Navbar = ExtractAtomValue<typeof navbarAtom>;

    const updateNavbar = (updates: Partial<Navbar>) =>
        setNavbar((prev) => ({ ...prev, ...updates }));

    if (!isMobile && isReading) {
        return (
            <div
                className={styles.navbarTrigger}
                onMouseEnter={() => updateNavbar({ hide: false })}
            />
        );
    }
}

export function HydrateFallback() {
    const theme = useAtomValue(themeAtom);

    return (
        <main className={styles.fallback} data-theme={theme}>
            <PuffLoader color={themes[theme].text} />
        </main>
    );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
    const theme = useAtomValue(themeAtom);
    const navigate = useNavigate();

    let message = "Oops!";
    let details = "An unexpected error occurred.";
    let stack: string | undefined;

    if (isRouteErrorResponse(error)) {
        message = error.status === 404 ? "404" : "Error";
        details =
            error.status === 404
                ? "The requested page could not be found."
                : error.statusText || details;
    } else if (import.meta.env.DEV && error && error instanceof Error) {
        details = error.message;
        stack = error.stack;
    }

    return (
        <main className={styles.app} data-theme={theme}>
            <NavBar />
            <div id="error-boundary">
                <div id="details">
                    <h1>{message}</h1>
                    <p>{details}</p>
                    <p>{JSON.stringify(error)}</p>
                    <button id="back" onClick={() => navigate(-1)}>
                        Go back
                    </button>
                    {stack && (
                        <pre>
                            <code>{stack}</code>
                        </pre>
                    )}
                </div>
            </div>
        </main>
    );
}
