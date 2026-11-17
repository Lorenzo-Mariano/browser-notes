import styles from "./account.module.scss";
import { useViewportEdges } from "./utils/useViewportEdges";
import { useRef } from "react";
import { Form, useNavigation } from "react-router";
import type { JwtPayload } from "~/api";

export function AccountModal({ user }: { user: JwtPayload }) {
    const { state } = useNavigation();
    const modalRef = useRef<HTMLDivElement>(null);
    const { left, right } = useViewportEdges(modalRef);

    return (
        <div
            id="account"
            popover="auto"
            className={styles.account}

            ref={modalRef}
            data-touching-left={left}
            data-touching-right={right}
        >
            <Form action="/logout" method="POST">
                <header>
                    <h2>Account</h2>
                    <p>Logged in: {user.eml}</p>
                </header>
                {state != "idle" && <span>Logging out...</span>}
                <input type="submit" value="Logout" />
            </Form>
        </div>
    );
}
