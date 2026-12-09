import type { Route } from "./+types/_actions.logout";
import { redirect } from "react-router";
import { api } from "~/api";

export async function clientAction(_action: Route.ClientActionArgs) {
    await api.logout();
    return redirect("/");
}
