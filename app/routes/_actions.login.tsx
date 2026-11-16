import type { Route } from "./+types/_actions.login";
import { api } from "~/api";

export async function clientAction({ request }: Route.ActionArgs) {
    const credentials = await request.formData();
    return await api.login(credentials);
}
