import type { Route } from "./+types/route";
import styles from "./sign-up.module.scss";
import { Form } from "react-router";

export async function clientAction({ request }: Route.ActionArgs) {
    try {
        const response: { message: string[]; email: string } = await fetch(
            import.meta.env.VITE_API_URL + "/auth/sign-up",
            {
                headers: {
                    "Content-Type": "application/json",
                },
                method: "POST",
                credentials: "include",
                body: JSON.stringify(
                    Object.fromEntries(await request.formData()),
                ),
            },
        ).then(async (res) => await res.json());

        console.log(response);
        return response;
    } catch (error) {
        console.log("throwing err");
        throw error;
    }
}

export default function SignUp({ actionData }: Route.ComponentProps) {
    return (
        <div id="page" className={styles.page}>
            <Form method="POST" className="">
                <h1>Sign Up</h1>
                <span>
                    also you would do well to add a mascot or smth here.
                </span>
                <span>
                    (no showing of errors just yet. check if response is ok,
                    return messages accordingly.)
                </span>
                {actionData?.email &&
                    actionData.message.map((message) => <h2>{message}</h2>)}
                <span>Email</span>
                <input name="email" type="email" required />

                <span>Password</span>
                <input name="password" type="password" />

                <span>Confirm Password</span>
                <input name="confirmPassword" type="password" />

                <button className="" type="submit">
                    Sign Up
                </button>
            </Form>
        </div>
    );
}
