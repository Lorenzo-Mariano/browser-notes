import { AccountModal } from "./account-modal";
import { ImportModal } from "./import-modal";
import { LoginModal } from "./login-modal";
import styles from "./navbar.module.scss";
import { SettingsModal } from "./settings-modal";
import { SignUpModal } from "./sign-up-modal";
import { useAtom, useAtomValue } from "jotai";
import {
    Import,
    LibraryBig,
    Lock,
    LockOpen,
    LogIn,
    Settings,
    User,
    UserPlus,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router";
import { navbarAtom, userAtom } from "~/app-atoms";

export function NavBar() {
    const thickness = 2;
    const user = useAtomValue(userAtom);
    const { pathname } = useLocation();
    const isReading = pathname.startsWith("/read/");
    const [navbar, setNavbar] = useAtom(navbarAtom);
    const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    function introduceSidebar(timer = 1000) {
        setNavbar((prev) => ({ ...prev, hide: false }));

        if (hideTimer.current) {
            clearTimeout(hideTimer.current);
        }

        if (isReading) {
            hideTimer.current = setTimeout(() => {
                setNavbar((prev) => ({ ...prev, hide: true }));
            }, timer);
        }
    }

    function cancelHide() {
        if (hideTimer.current) {
            clearTimeout(hideTimer.current);
            hideTimer.current = null;
        }
    }

    useEffect(() => {
        setNavbar({ hide: isReading, blockHiding: false });
        cancelHide();

        return cancelHide;
    }, [pathname]);

    return (
        <>
            {isReading && (
                <div
                    className={styles.trigger}
                    onMouseEnter={() =>
                        setNavbar((prev) => ({ ...prev, hide: false }))
                    }
                />
            )}
            <div
                className={`${styles.wrapper} ${navbar.hide && !navbar.blockHiding ? styles.hidden : ""}`}
            >
                <nav
                    className={`${styles.navbar}`}
                    onMouseLeave={() => introduceSidebar()}
                >
                    <NavLink to="/">
                        <LibraryBig strokeWidth={thickness} />
                    </NavLink>
                    <button
                        className={styles.importButton}
                        popoverTarget="import"
                    >
                        <Import strokeWidth={thickness} />
                        <ImportModal />
                    </button>
                    {user?.eml ? (
                        <button
                            popoverTarget="account"
                            className={styles.accountButton}
                        >
                            <User strokeWidth={thickness} />
                            <AccountModal user={user} />
                        </button>
                    ) : (
                        <>
                            <button
                                className={styles.loginButton}
                                popoverTarget="login"
                            >
                                <LogIn strokeWidth={thickness} />
                                <LoginModal />
                            </button>
                            <button
                                className={styles.signupButton}
                                popoverTarget="sign-up"
                            >
                                <UserPlus strokeWidth={thickness} />
                                <SignUpModal />
                            </button>
                        </>
                    )}
                    <button
                        className={styles.settingsButton}
                        popoverTarget="settings"
                    >
                        <Settings strokeWidth={thickness} />
                        <SettingsModal />
                    </button>
                    {isReading && (
                        <button
                            className={
                                navbar.blockHiding ? styles.locked : undefined
                            }
                            onClick={() =>
                                setNavbar((prev) => ({
                                    hide: false,
                                    blockHiding: !prev.blockHiding,
                                }))
                            }
                        >
                            {navbar.blockHiding ? <Lock /> : <LockOpen />}
                        </button>
                    )}
                </nav>
            </div>
        </>
    );
}
