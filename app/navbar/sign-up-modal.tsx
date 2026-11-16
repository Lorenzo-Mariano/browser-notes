import styles from "./sign-up-modal.module.scss";
import { useFetcher } from "react-router";

export function SignUpModal() {
    const { Form, data, state } = useFetcher();

    return (
        <div id="sign-up" popover="auto" className={styles.signUp}>
            <Form action="/sign-up" method="POST">
                <header>
                    <h2>Sign Up</h2>
                    <p>Create an account to save your books.</p>
                </header>

                {data?.message?.map((message: string) => (
                    <span
                        key={message}
                        className={data.ok ? styles.success : styles.error}
                    >
                        {message}
                    </span>
                ))}

                <span>Email</span>
                <input name="email" type="email" required />

                <span>Password</span>
                <input name="password" type="password" required />

                <span>Confirm Password</span>
                <input name="confirmPassword" type="password" required />

                <div className={styles.submitWrapper}>
                    <input
                        type="submit"
                        value={
                            state === "submitting"
                                ? "Creating account..."
                                : "Sign Up"
                        }
                        disabled={state === "submitting"}
                    />
                </div>
            </Form>
        </div>
    );
}
