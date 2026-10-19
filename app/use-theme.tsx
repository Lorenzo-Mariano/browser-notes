import { createContext, useContext, useState, type ReactNode } from "react";

export const ThemeContext = createContext<null | {
    theme: string;
    setTheme: React.Dispatch<React.SetStateAction<string>>;
}>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setTheme] = useState("tokyo-night");

    return (
        <ThemeContext.Provider value={{ theme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const ctx = useContext(ThemeContext);

    if (!ctx) {
        throw new Error("useTheme must be used within ThemeProvider");
    }

    return ctx;
}
