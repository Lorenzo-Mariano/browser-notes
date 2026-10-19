import styles from "./navbar.module.scss";

const themes = ["light", "solarized-light", "gruvbox", "nord", "tokyo-night"];

function formatThemeName(theme: string): string {
    if (theme.length === 1) {
        return theme.toUpperCase();
    }

    const words = theme.split("-");

    const uppercasedWords = words.map((word) => {
        return `${word.charAt(0).toUpperCase()}${word.substring(1)}`;
    });

    return uppercasedWords.join(" ");
}

export function SettingsModal({
    setTheme,
}: {
    setTheme: React.Dispatch<React.SetStateAction<string>>;
}) {
    return (
        <dialog id="settings" popover="auto" className={styles.settings}>
            <div>
                <h1>Settings</h1>
                <section>
                    <h2>Theme</h2>
                    <ul className="theme-select">
                        {themes.map((t, idx) => (
                            <li key={idx}>
                                <span onClick={() => setTheme(t)}>
                                    {formatThemeName(t)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>

                <section>
                    <h2>EPub Viewer</h2>
                    <ul>
                        <li>font size</li>
                        <li>font family</li>
                        <li>
                            Allow scripts (meaning u can click links in the doc)
                        </li>
                    </ul>
                </section>

                <section>
                    <h2>PDF Viewer</h2>
                    <ul>
                        <li>single spread</li>
                        <li>double spread</li>
                    </ul>
                </section>
            </div>
        </dialog>
    );
}
