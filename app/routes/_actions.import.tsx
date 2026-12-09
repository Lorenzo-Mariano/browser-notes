import type { Route } from "./+types/_actions.import";
import { api } from "~/api";

export async function clientAction({ request }: Route.ActionArgs) {
    const response = await api.uploadBooks(await request.formData());
    return response;
}
