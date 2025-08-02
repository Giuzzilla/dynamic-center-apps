import { createFileRoute } from "@tanstack/react-router";
import { Loader } from "lucide-react";
import { CustomerData } from "@/components/customer-data";
import { CustomerNotes } from "@/components/customer-notes";
import { CustomerSubscriptions } from "@/components/customer-subscriptions";
import { queryClient } from "@/main";
import {
	customersQueryOptions,
	notesQueryOptions,
	useCustomer,
} from "@/queries/customers";

export const Route = createFileRoute("/clienti/$id")({
	component: RouteComponent,
	loader: ({ params }) => {
		const customerId = params.id;

		queryClient.ensureQueryData(customersQueryOptions);
		queryClient.ensureQueryData(notesQueryOptions(Number(customerId)));
	},
});

function RouteComponent() {
	const customerId = Route.useParams().id;

	const { data, isPending, isError } = useCustomer(Number(customerId));

	if (isPending) {
		return <Loader />;
	}

	if (isError || !data) {
		return <div>Errore nel caricamento del cliente</div>;
	}

	const { customer, subscriptions } = data;

	return (
		<>
			<CustomerData customer={customer} />
			<CustomerSubscriptions
				customer={customer}
				subscriptions={subscriptions}
			/>
			<CustomerNotes customer={customer} />
		</>
	);
}
