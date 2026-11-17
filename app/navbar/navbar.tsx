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
import { useCallback, useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router";
import { isMobileAtom, navbarAtom, userAtom } from "~/app-atoms";

export function NavBar() {
    const thickness = 2;
    const user = useAtomValue(userAtom);
    const isMobile = useAtomValue(isMobileAtom);
    const { pathname } = useLocation();

    const isReading = pathname.startsWith("/read/");
    const [navbar, setNavbar] = useAtom(navbarAtom);

    const updateNavbar = (updates: Partial<typeof navbar>) =>
        setNavbar((prev) => ({ ...prev, ...updates }));

    useEffect(() => {
        setNavbar({ hide: isReading, blockHiding: false });
    }, [pathname]);

    const navClass = [
        styles.wrapper,
        navbar.hide && !navbar.blockHiding && styles.hidden,
        isReading && styles.isReading,
    ]
        .filter(Boolean)
        .join(" ");

    function Trigger() {
        if (!isMobile && isReading) {
            return (
                <div
                    className={styles.trigger}
                    onMouseEnter={() => updateNavbar({ hide: false })}
                />
            );
        }
    }

    const hideTimeout = useRef<number | undefined>(undefined);

    const cancelHide = useCallback(() => {
        window.clearTimeout(hideTimeout.current);
        hideTimeout.current = undefined;
    }, []);

    // don't fire after unmount
    useEffect(() => cancelHide, [cancelHide]);

    return (
        <>
            <Trigger />
            <div className={navClass}>
                <nav
                    className={styles.navbar}
                    onMouseEnter={cancelHide}
                    onMouseLeave={() => {
                        if (!isReading || isMobile) return;

                        cancelHide(); // avoid stacking timers
                        hideTimeout.current = window.setTimeout(() => {
                            updateNavbar({ hide: true });
                        }, 1000);
                    }}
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
                                popoverTarget="login"
                                className={styles.loginButton}
                            >
                                <LogIn strokeWidth={thickness} />
                                <LoginModal />
                            </button>

                            <button
                                popoverTarget="sign-up"
                                className={styles.signupButton}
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
                                updateNavbar({
                                    hide: false,
                                    blockHiding: !navbar.blockHiding,
                                })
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
