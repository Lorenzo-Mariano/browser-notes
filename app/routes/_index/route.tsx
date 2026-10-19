import type { Route } from "./+types/route";
import styles from "./index.module.scss";
import { NavLink } from "react-router";
import { api } from "~/api";

export async function clientLoader() {
    const books = await api.getMyBooks();
    return books;
}

export default function Bookshelf({ loaderData: books }: Route.ComponentProps) {
    return (
        <div className={styles.page}>
            {!books && <LoginPrompt />}
            <section className={styles.books}>
                {books?.length === 0 ? (
                    <div>
                        <h1>You have no books.</h1>
                        <span>Import some to get started.</span>
                    </div>
                ) : (
                    books?.map((book) => {
                        return (
                            <NavLink
                                key={book.id}
                                to={`/read/${book.id}`}
                                className={styles.book}
                            >
                                {book.thumbnail && (
                                    <div className={styles.imgFrame}>
                                        <img
                                            src={`${import.meta.env.VITE_API_URL}/books/${book.id}/thumbnail`}
                                            alt={`Book cover for ${book.title}`}
                                        />
                                    </div>
                                )}
                                <span>{book.title}</span>
                            </NavLink>
                        );
                    })
                )}
            </section>
        </div>
    );
}

function LoginPrompt() {
    return (
        <div className={styles.loginPrompt}>
            <h1>You are not logged in.</h1>
            <span>Please create an account or login to see your books.</span>
        </div>
    );
}

export function ErrorBoundary({ error, loaderData }: Route.ErrorBoundaryProps) {
    console.log(error);

    return (
        <div className="error">
            <h1>Something went wrong.</h1>
            <pre>{JSON.stringify(error, null, 2)}</pre>
            <pre>{JSON.stringify(loaderData, null, 2)}</pre>
        </div>
    );
}
