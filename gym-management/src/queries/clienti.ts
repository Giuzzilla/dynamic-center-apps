import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";
import { redirect } from "@tanstack/react-router";
import { type CreateCustomerDTO, commands } from "@/bindings";
import { queryClient } from "@/main";

async function fetchCustomers() {
	const customersMsg = await commands.customers();
	if (customersMsg.status === "ok") {
		return customersMsg.data;
	}

	return null;
}

async function fetchCustomer(id: number) {
	const userMsg = await commands.customer(id);
	if (userMsg.status === "ok") {
		return userMsg.data;
	}

	return null;
}

async function fetchNotes() {
	const usersMsg = await commands.customerNotes();
	if (usersMsg.status === "ok") {
		return usersMsg.data;
	}

	return null;
}

export const customersQueryOptions = queryOptions({
	queryFn: fetchCustomers,
	queryKey: ["customers"],
});

export const useCustomers = () => useQuery(customersQueryOptions);

// function userQueryOptions(id: number) {
//     return queryOptions({
//         queryFn: () => fetchUser(id),
//         queryKey: ['user', id],
//     })

// };

export const useCustomer = (id: number) => {
	const { data: customers } = useCustomers();

	return useQuery({
		queryFn: () => {
			if (!customers) return null;
			return customers.find(({ customer }) => customer.id === id) || null;
		},
		queryKey: ["customer", id],
	});
};

// export const useUser = (id: number) => {

//     return {
//         queryFn: () => users?.find((user) => user.id == id),
//         queryKey: ["user"]
//     }

// }

export const useCreateCustomer = () =>
	useMutation({
		mutationFn: (user: CreateCustomerDTO) => commands.createUser(user),
		onSuccess: () => {
			queryClient.invalidateQueries(customersQueryOptions);
			alert("Utente creato con successo!");
		},
	});
