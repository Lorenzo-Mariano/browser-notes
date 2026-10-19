import styles from "./navbar.module.scss";
import { Form, useNavigation } from "react-router";

export function AccountModal() {
    const { state } = useNavigation();

    return (
        <dialog id="account" popover="auto" className={styles.account}>
            <div>
                <h1>manage acc here ig</h1>
                <Form action="/logout" method="POST">
                    <h1>Logout?</h1>
                    {state != "idle" && <span>Logging out...</span>}
                    <input type="submit" />
                </Form>
            </div>
        </dialog>
    );
}
