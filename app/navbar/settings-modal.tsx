import styles from "./settings.module.scss";
import { useAtom, useSetAtom } from "jotai";
import { settingsAtom, themeAtom, themeNames, type Theme } from "~/app-atoms";

export function SettingsModal() {
    const setTheme = useSetAtom(themeAtom);
    const [settings, setSettings] = useAtom(settingsAtom);

    return (
        <div id="settings" popover="auto" className={styles.settings}>
            <div>
                <h2>Settings</h2>
                <section>
                    <h3>Theme</h3>
                    <ul className="theme-select">
                        {themeNames.map((t, idx) => (
                            <li key={idx}>
                                <span onClick={() => setTheme(t)}>
                                    {formatThemeName(t)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>

                <section>
                    <h3>EPub Viewer</h3>
                    <ul>
                        <li>font size</li>
                        <li>font family</li>
                        <li>Allow scripts</li>
                    </ul>
                </section>

                <section className={styles.pdf}>
                    <h3>PDF Viewer</h3>
                    <div>
                        <input
                            id="pdf-theme"
                            type="checkbox"
                            checked={settings.pdfFollowsTheme}
                            onChange={(e) =>
                                setSettings((prev) => ({
                                    ...prev,
                                    pdfFollowsTheme: e.target.checked,
                                }))
                            }
                        />
                        <label htmlFor="pdf-theme">
                            Apply theme colors to pages
                        </label>
                    </div>
                </section>
            </div>
        </div>
    );
}

function formatThemeName(theme: Theme) {
    if (theme.length === 1) {
        return theme.toUpperCase();
    }

    const words = theme.split("-");

    const uppercasedWords = words.map((word) => {
        return `${word.charAt(0).toUpperCase()}${word.substring(1)}`;
    });

    return uppercasedWords.join(" ");
}
