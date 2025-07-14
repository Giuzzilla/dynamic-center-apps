import "../../styles/index.css";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button, Input, Popover, Switch } from "antd";
import { FilterIcon, Loader, PlusIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { CustomersTable } from "@/components/customers-table";
import { queryClient } from "@/main";
import { customersQueryOptions, useCustomers } from "@/queries/clienti";

export const Route = createFileRoute("/clienti/")({
	component: Clienti,
	loader: () => {
		queryClient.ensureQueryData(customersQueryOptions);
	},
});

export default function Clienti() {
	const [filter, setFilter] = useState<string>("");

	const { data: allCustomers, isPending, isError } = useCustomers();

	const customers = useMemo(() => {
		if (!allCustomers) return [];
		return allCustomers.filter(({ customer }) => {
			return (
				customer.first_name.toLowerCase().includes(filter.toLowerCase()) ||
				customer.last_name.toLowerCase().includes(filter.toLowerCase()) ||
				customer.fiscal_code?.toLowerCase().includes(filter.toLowerCase())
			);
		});
	}, [allCustomers, filter]);

	if (isPending) {
		return <Loader />;
	}

	if (isError) {
		return "Errore nel caricare gli utenti, chiedere a Giulio";
	}

	return (
		<>
			<div className="flex gap-4">
				<h1>Clienti</h1>
				<Link to="/crea_cliente">
					<Button type="primary">
						<PlusIcon />
						Crea
					</Button>
				</Link>
			</div>
			<div className="flex gap-4">
				<Popover content={<Switch>Attivo</Switch>}>
					<Button>
						<FilterIcon /> Filters
					</Button>
				</Popover>
				<Input
					placeholder="Cerca un cliente"
					allowClear
					size="large"
					className="w-1/2"
					onChange={(e) => {
						setFilter(e.target.value);
					}}
				/>
			</div>
			<div className="container mx-auto py-10">
				<CustomersTable customers={customers} />
			</div>
		</>
	);
}
