import type { Route } from "./+types/import";
import { api } from "~/api";

export async function clientAction({ request }: Route.ActionArgs) {
    try {
        const response = await api.uploadBooks(await request.formData());
        return response;
    } catch (error) {
        throw error;
    }
}
