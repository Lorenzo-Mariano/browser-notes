import styles from "./login.module.scss";
import { useFetcher } from "react-router";

export function LoginModal() {
    const { Form, data, state } = useFetcher();

    return (
        <div id="login" popover="auto" className={styles.login}>
            <Form method="POST" action="/login">
                <header>
                    <h2>Login</h2>
                    <p>Sign in to see your books.</p>
                </header>

                {data?.error && (
                    <span className={styles.error}>{data.message}</span>
                )}

                <span>Email</span>
                <input name="email" type="email" required />

                <span>Password</span>
                <input name="password" type="password" required />

                <div className={styles.submitWrapper}>
                    <input
                        type="submit"
                        value={
                            state === "submitting" ? "Logging in..." : "Login"
                        }
                    />
                </div>
            </Form>
        </div>
    );
}
