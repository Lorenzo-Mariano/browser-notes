const apiUrl = import.meta.env.VITE_API_URL;

export const api = {
    me: async () => {
        const res = await fetch(apiUrl + "/auth/me", {
            credentials: "include",
        });

        if (!res.ok) {
            return null;
        }

        const user = await res.json();
        return user as JwtPayload;
    },

    getMyBooks: async () => {
        const res = await fetch(apiUrl + "/books", {
            credentials: "include",
        });

        if (!res.ok) {
            const error: Exception = await res.json();

            if (error.error === "Unauthorized") {
                return null;
            }

            throw new Error(`getBooks failed: ${error.message}`);
        }

        const books = await res.json();
        return books as Book[];
    },

    getBook: async (id: string) => {
        const res = await fetch(apiUrl + "/books/read/" + id, {
            credentials: "include",
        });

        if (!res.ok) {
            const error = (await res.json()) as Exception;
            throw new Error(`getBook failed: ${error.message}`);
        }

        const contentType = res.headers.get("Content-Type");

        if (contentType === "application/epub+zip") {
            const book = await res.arrayBuffer();
            return { mimeType: contentType, epubBuffer: book };
        }

        if (contentType === "application/epub+zip; charset=utf-8") {
            const signedUrl = await res.text();
            return { mimeType: contentType, signedUrl };
        }

        if (contentType === "application/pdf; charset=utf-8") {
            const signedUrl = await res.text();
            return { mimeType: contentType, signedUrl };
        }

        if (contentType === "application/pdf") {
            const book = await res.bytes();
            return { mimeType: contentType, pdfBuffer: book };
        }
    },

    uploadBooks: async (books: FormData) => {
        const token = String(books.get("cf-turnstile-response") ?? "");
        books.delete("cf-turnstile-response");

        const response = await fetch(import.meta.env.VITE_API_URL + "/books", {
            method: "POST",
            credentials: "include",
            headers: { "X-Turnstile-Token": token },
            body: books,
        });

        if (!response.ok) {
            const error = (await response.json()) as Exception;
            return error;
        }

        return (await response.json()) as { message: string };
    },

    getBookmarks: async (id: number) => {
        const res = await fetch(apiUrl + `/books/${id}/bookmarks`, {
            credentials: "include",
        });

        if (!res.ok) {
            const error: Exception = await res.json();
            throw new Error(`getBookmarks failed: ${error.message}`);
        }

        return (await res.json()) as { bookmarks: string[] };
    },

    // epubs use cfi strings, but we'll just call it a page aqui
    addBookmark: async (id: number, page: string) => {
        const res = await fetch(apiUrl + `/books/${id}/bookmark`, {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ page }),
        });

        if (!res.ok) {
            const error: Exception = await res.json();
            throw new Error(`addBookmark failed: ${error.message}`);
        }
    },

    removeBookmark: async (id: number, page: string) => {
        const res = await fetch(apiUrl + `/books/${id}/bookmark`, {
            method: "DELETE",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ page }),
        });

        if (!res.ok) {
            const error: Exception = await res.json();
            throw new Error(`removeBookmark failed: ${error.message}`);
        }
    },

    removeBook: async (id: number) => {
        const response = await fetch(
            import.meta.env.VITE_API_URL + "/books/remove/" + id,
            { method: "DELETE", credentials: "include" },
        );

        if (!response.ok) {
            const error = (await response.json()) as Exception;
            throw new Error("Failed to delete book: " + error.message);
        }

        return (await response.json()) as { message: string };
    },

    login: async (inputs: FormData) => {
        const credentials = Object.fromEntries(inputs);

        const res = await fetch(apiUrl + "/auth/login", {
            headers: {
                "Content-Type": "application/json",
            },
            method: "POST",
            credentials: "include",
            body: JSON.stringify(credentials),
        });

        if (!res.ok) {
            const error = (await res.json()) as Exception;

            if (error.message === "Invalid email or password.") {
                return error;
            }

            throw new Error("Login failed: " + error.message);
        }

        return (await res.json()) as { message: string };
    },

    signUp: async (inputs: FormData) => {
        const credentials = Object.fromEntries(inputs) as {
            email: string;
            password: string;
            confirmPassword: string;
        };

        if (credentials.password !== credentials.confirmPassword) {
            return {
                ok: false,
                email: credentials.email,
                message: ["Passwords do not match."],
            };
        }

        const res = await fetch(apiUrl + "/auth/sign-up", {
            headers: {
                "Content-Type": "application/json",
            },
            method: "POST",
            credentials: "include",
            body: JSON.stringify({
                email: credentials.email,
                password: credentials.password,
                confirmPassword: credentials.confirmPassword,
            }),
        });

        if (!res.ok) {
            const error = (await res.json()) as Exception;

            const messages = Array.isArray(error.message)
                ? error.message
                : [error.message];

            return {
                email: credentials.email,
                message: messages,
            };
        }

        const response = await res.json();

        return { ok: true, ...response } as {
            ok: boolean;
            message: string[];
            email: string;
        };
    },

    logout: async () => {
        const res = await fetch(apiUrl + "/auth/logout", {
            credentials: "include",
            method: "POST",
        });

        if (!res.ok) {
            const error = (await res.json()) as Exception;
            throw new Error(`Logout failed: ${error.message}`);
        }

        return await res.json();
    },
};

// Assuming the server throws one
type Exception = {
    message: string;
    error?: string;
    statusCode: number;
};

export type JwtPayload = {
    sub: number;
    eml: string;
    iat: number;
    exp: number;
};

export type Book = {
    id: number;
    title: string;
    key: string;
    mimetype: string;
    thumbnail?: string;
};
