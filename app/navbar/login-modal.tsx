import styles from "./login.module.scss";
import { useViewportEdges } from "./utils/useViewportEdges";
import { useRef } from "react";
import { useFetcher } from "react-router";

export function LoginModal() {
    const fetcher = useFetcher();
    const modalRef = useRef<HTMLDivElement>(null);
    const { left, right } = useViewportEdges(modalRef);

    return (
        <div
            id="login"
            popover="auto"
            className={styles.login}

            ref={modalRef}
            data-touching-left={left}
            data-touching-right={right}
        >
            <fetcher.Form method="POST" action="/login">
                <header>
                    <h2>Login</h2>
                    <p>Sign in to see your books.</p>
                </header>

                {fetcher.data?.error && (
                    <span className={styles.error}>{fetcher.data.message}</span>
                )}

                <span>Email</span>
                <input name="email" type="email" required />

                <span>Password</span>
                <input name="password" type="password" required />

                <input
                    type="submit"
                    value={
                        fetcher.state === "submitting"
                            ? "Logging in..."
                            : "Login"
                    }
                />
            </fetcher.Form>
        </div>
    );
}
