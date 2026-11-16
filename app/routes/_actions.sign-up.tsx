import type { Route } from "./+types/_actions.sign-up";
import { api } from "~/api";

export async function clientAction({ request }: Route.ClientActionArgs) {
    const credentials = await request.formData();
    return await api.signUp(credentials);
}
