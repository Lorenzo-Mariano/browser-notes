import styles from "./settings.module.scss";
import { useAtom } from "jotai";
import { settingsAtom, themeAtom, themeNames, type Theme } from "~/app-atoms";

export function SettingsModal() {
    const [theme, setTheme] = useAtom(themeAtom);
    const [settings, setSettings] = useAtom(settingsAtom);

    return (
        <div id="settings" popover="auto" className={styles.settings}>
            <header>
                <h2>Settings</h2>
                <p>Modify the look and feel to your liking.</p>
            </header>

            <fieldset className={styles.theme}>
                <legend>Theme</legend>
                <div>
                    {themeNames.map((themeName) => (
                        <label htmlFor={themeName} key={themeName}>
                            <input
                                type="radio"
                                name="theme"
                                id={themeName}
                                value={themeName}
                                checked={theme === themeName}
                                onChange={() => setTheme(themeName)}
                            />

                            {" " + formatThemeName(themeName)}
                        </label>
                    ))}
                </div>
            </fieldset>

            <fieldset className={styles.pdf} id="pdf">
                <legend>PDF Viewer</legend>
                <div>
                    <label htmlFor="pdf-theme">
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
                        Apply theme colors to pages
                    </label>
                </div>
            </fieldset>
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
