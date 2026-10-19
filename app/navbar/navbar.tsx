import { AccountModal } from "./account-modal";
import { ImportModal } from "./import-modal";
import { LoginModal } from "./login-modal";
import styles from "./navbar.module.scss";
import { SettingsModal } from "./settings-modal";
import {
    Brush,
    Import,
    LibraryBig,
    LogIn,
    Settings,
    User,
    UserPlus,
} from "lucide-react";
import { NavLink } from "react-router";
import type { JwtPayload } from "~/api";

export function NavBar({
    user,
    setTheme,
}: {
    user: JwtPayload | null;
    setTheme: React.Dispatch<React.SetStateAction<string>>;
}) {
    const thickness = 2;

    return (
        <nav className={styles.sidebar}>
            <NavLink to="/">
                <LibraryBig strokeWidth={thickness} />
            </NavLink>
            <button popoverTarget="import">
                <Import strokeWidth={thickness} />
                <ImportModal />
            </button>
            <NavLink to="/sketchboard">
                <Brush strokeWidth={thickness} />
            </NavLink>
            {user?.eml ? (
                <button popoverTarget="account">
                    <User strokeWidth={thickness} />
                    <AccountModal />
                </button>
            ) : (
                <>
                    <button popoverTarget="login">
                        <LogIn strokeWidth={thickness} />
                        <LoginModal />
                    </button>
                    <NavLink to="/sign-up">
                        <UserPlus strokeWidth={thickness} />
                    </NavLink>
                </>
            )}
            <button popoverTarget="settings">
                <Settings strokeWidth={thickness} />
                <SettingsModal setTheme={setTheme} />
            </button>
        </nav>
    );
}
