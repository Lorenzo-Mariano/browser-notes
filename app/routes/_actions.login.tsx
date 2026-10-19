import type { Route } from "./+types/login";
import { redirect } from "react-router";
import { api } from "~/api";

export async function clientAction({ request }: Route.ActionArgs) {
    const credentials = await request.formData();
    await api.login(credentials);
    return redirect("/");
}
