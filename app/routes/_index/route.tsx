import type { Route } from "./+types/route";
import { BookContextMenu } from "./book-context-menu";
import styles from "./index.module.scss";
import { Toast } from "./toast";
import { useEffect, useState, type MouseEvent } from "react";
import { NavLink, useSubmit } from "react-router";
import { api, type Book } from "~/api";

export async function clientAction({ request }: Route.ClientActionArgs) {
    const formData = await request.formData();
    const bookId = Number(formData.get("bookId"));
    await api.removeBook(bookId);
    return { deleted: true };
}

export async function clientLoader() {
    const books = await api.getMyBooks();
    return books;
}

export default function Bookshelf({
    loaderData: books,
    actionData,
}: Route.ComponentProps) {
    const submit = useSubmit();
    const [toast, setToast] = useState<string | null>(null);
    const [openMenuId, setOpenMenuId] = useState<number | null>(null);

    useEffect(() => {
        if (actionData?.deleted) {
            setToast("Book deleted.");
        }
    }, [actionData]);

    return (
        <div id="page" className={styles.page}>
            {books ? (
                <section className={styles.books}>
                    {books?.length === 0 ? (
                        <div className={styles.noBooks}>
                            <h1>You have no books.</h1>
                            <span>Import some to get started.</span>
                        </div>
                    ) : (
                        books?.map((book) => (
                            <Book
                                key={book.id}
                                book={book}
                                openMenuId={openMenuId}
                                setOpenMenuId={setOpenMenuId}
                                onDelete={(id) =>
                                    submit(
                                        { bookId: String(id) },
                                        { method: "delete" },
                                    )
                                }
                            />
                        ))
                    )}
                </section>
            ) : (
                <LoginPrompt />
            )}

            <BookToast message={toast} onClose={() => setToast(null)} />
        </div>
    );
}

function Book({
    book,
    openMenuId,
    setOpenMenuId,
    onDelete,
}: {
    book: Book;
    openMenuId: number | null;
    setOpenMenuId: (id: number | null) => void;
    onDelete: (id: number) => void;
}) {
    const [position, setPosition] = useState<{
        x: number;
        y: number;
    } | null>(null);

    const isOpen = openMenuId === book.id;

    function showMenu(event: MouseEvent) {
        event.preventDefault();

        setPosition({
            x: event.clientX,
            y: event.clientY,
        });

        setOpenMenuId(book.id);
    }

    return (
        <>
            <NavLink
                to={`/read/${book.id}`}
                className={styles.book}
                onContextMenu={showMenu}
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

            {isOpen && position && (
                <BookContextMenu
                    x={position.x}
                    y={position.y}
                    onEdit={() => {
                        console.log("edit", book.id);
                    }}
                    onDelete={() => {
                        onDelete(book.id);
                        setOpenMenuId(null);
                    }}
                    onClose={() => setOpenMenuId(null)}
                />
            )}
        </>
    );
}

function BookToast({
    message,
    onClose,
}: {
    message: string | null;
    onClose: () => void;
}) {
    if (!message) return null;

    return <Toast message={message} onClose={onClose} />;
}

function LoginPrompt() {
    return (
        <div className={styles.loginPrompt}>
            <h1>You are not logged in.</h1>
            <span>Please create an account or login to see your books.</span>
        </div>
    );
}
