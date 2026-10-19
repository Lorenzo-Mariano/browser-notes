import styles from "./navbar.module.scss";
import { Form } from "react-router";

export function LoginModal() {
    return (
        <dialog id="login" popover="auto" className={styles.login}>
            <Form method="POST" action="/login">
                <h1>Login</h1>
                <span>Email</span>
                <input name="email" type="email" required />

                <span>Password</span>
                <input name="password" type="password" required />

                <input type="submit" />
            </Form>
        </dialog>
    );
}
