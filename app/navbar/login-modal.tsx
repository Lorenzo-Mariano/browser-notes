import styles from "./login.module.scss";
import { Form } from "react-router";

export function LoginModal() {
    return (
        <div id="login" popover="auto" className={styles.login}>
            <Form method="POST" action="/login">
                <h2>Login</h2>
                <span>Email</span>
                <input name="email" type="email" required />

                <span>Password</span>
                <input name="password" type="password" required />

                <input type="submit" />
            </Form>
        </div>
    );
}
