import { createFileRoute } from "@tanstack/react-router";
import { Loader } from "lucide-react";
import { queryClient } from "@/main";
import { customersQueryOptions, useCustomer } from "@/queries/clienti";

export const Route = createFileRoute("/clienti/$id")({
	component: RouteComponent,
	loader: () => {
		queryClient.ensureQueryData(customersQueryOptions);
	},
});

function RouteComponent() {
	const userId = Route.useParams().id;

	const { data, isPending, isError } = useCustomer(Number(userId));

	if (isPending) {
		return <Loader />;
	}

	if (isError || !data) {
		return <div>Errore nel caricamento del cliente</div>;
	}

	const { customer } = data;

	return (
		<div>
			Ciao {customer.first_name} {customer?.last_name}
		</div>
	);
}
