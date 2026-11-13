import styles from "./account.module.scss";
import { Form, useNavigation } from "react-router";
import type { JwtPayload } from "~/api";

export function AccountModal({ user }: { user: JwtPayload }) {
    const { state } = useNavigation();

    return (
        <div id="account" popover="auto" className={styles.account}>
            <Form action="/logout" method="POST">
                <div>
                    <h2>Account</h2>
                    <span>Logged in as {user.eml}</span>
                </div>
                {state != "idle" && <span>Logging out...</span>}
                <input type="submit" value="Logout" />
            </Form>
        </div>
    );
}
