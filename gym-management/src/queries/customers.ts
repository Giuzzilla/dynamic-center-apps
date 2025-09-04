import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  BaseDirectory,
  copyFile,
  exists,
  mkdir,
  readFile,
  remove,
} from '@tauri-apps/plugin-fs';
import { App as AntdApp } from 'antd';
import {
  type CreateCustomerDTO,
  type CreateSubscriptionDTO,
  type CustomerDTO,
  commands,
  type EditCustomerDTO,
  type EditSubscriptionDTO,
} from '@/bindings';

async function fetchNotes(customerId: number) {
  const usersMsg = await commands.customerNotes(customerId);
  if (usersMsg.status === 'error') {
    throw new Error(usersMsg.error);
  }
  return usersMsg.data;
}

export const notesQueryOptions = (customerId: number) =>
  queryOptions({
    queryFn: () => fetchNotes(customerId),
    queryKey: ['customerNotes', customerId],
  });

export const useNotes = (customerId: number) =>
  useQuery(notesQueryOptions(customerId));

async function createNote(customerId: number, note: string) {
  const response = await commands.createNote(customerId, note);
  if (response.status === 'error') {
    alert(response.error);
    throw new Error(response.error);
  }
  return response.data;
}

export const useCreateNote = (customerId: number) => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: ({ note }: { note: string }) => createNote(customerId, note),
    onSuccess: (note) => {
      queryClient.setQueryData(
        notesQueryOptions(customerId).queryKey,
        (oldNotes) => [note, ...(oldNotes || [])],
      );
      message.success('Nota aggiunta con successo!');
    },
    onError: (error) => message.error(error.message),
  });
};

async function editNote(noteId: number, note: string) {
  const response = await commands.editNote(noteId, note);
  if (response.status === 'error') {
    throw new Error(response.error);
  }
  return response.data;
}

export const useEditNote = (customerId: number) => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: ({ noteId, note }: { noteId: number; note: string }) =>
      editNote(noteId, note),
    onSuccess: async (note) => {
      queryClient.setQueryData(
        notesQueryOptions(customerId).queryKey,
        (oldNotes) => {
          if (!oldNotes) {
            queryClient.invalidateQueries(notesQueryOptions(customerId));
            return;
          }
          const index = oldNotes.findIndex((n) => n.id === note.id);
          if (index === -1) return oldNotes;
          const newNotes = [...oldNotes];
          newNotes[index] = note;
          return newNotes;
        },
      );
      message.success('Nota modificata con successo!');
    },
    onError: (error) => message.error(error.message),
  });
};

async function deleteNote(noteId: number) {
  const response = await commands.deleteNote(noteId);
  if (response.status === 'error') {
    throw new Error(response.error);
  }
  return response.data;
}

export const useDeleteNote = (customerId: number) => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: (noteId: number) => deleteNote(noteId),
    onSuccess: (_, noteId) => {
      queryClient.setQueryData(
        notesQueryOptions(customerId).queryKey,
        (oldNotes) => {
          if (!oldNotes) {
            queryClient.invalidateQueries(notesQueryOptions(customerId));
            return;
          }
          return oldNotes.filter((note) => note.id !== noteId);
        },
      );
      message.success('Nota eliminata con successo');
    },
  });
};

async function createSubscription(req: CreateSubscriptionDTO) {
  const response = await commands.createSubscription(req);
  if (response.status === 'error') {
    throw new Error(response.error);
  }
  return response.data;
}

export const useCreateSubscription = () => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: (req: CreateSubscriptionDTO) => createSubscription(req),
    onSuccess: (newSuscription, { customer_id }) => {
      queryClient.setQueryData(
        customersQueryOptions.queryKey,
        (oldCustomers) => {
          const idx = (oldCustomers || []).findIndex(
            ({ customer }) => customer.id === customer_id,
          );
          if (idx === -1) return oldCustomers;

          const newCustomers = [...(oldCustomers || [])];
          newCustomers[idx] = {
            customer: newCustomers[idx].customer,
            subscriptions: [...newCustomers[idx].subscriptions, newSuscription],
          };

          return newCustomers;
        },
      );
      message.success('Abbonamento aggiunto con successo!');
    },
  });
};

async function editSubscription(req: EditSubscriptionDTO) {
  const response = await commands.editSubscription(req);
  if (response.status === 'error') {
    throw new Error(response.error);
  }
  return response.data;
}

export const useEditSubscription = (customerId: number) => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: (req: EditSubscriptionDTO) => editSubscription(req),
    onSuccess: async (editedSubscriptions) => {
      queryClient.setQueryData(
        customersQueryOptions.queryKey,
        (oldCustomers) => {
          const idx = (oldCustomers || []).findIndex(
            ({ customer }) => customer.id === customerId,
          );
          if (idx === -1) return oldCustomers;

          const newCustomers = [...(oldCustomers || [])];
          const newSubscriptions = newCustomers[idx].subscriptions.map((sub) =>
            sub.id === editedSubscriptions.id ? editedSubscriptions : sub,
          );
          newCustomers[idx] = {
            customer: newCustomers[idx].customer,
            subscriptions: newSubscriptions,
          };

          return newCustomers;
        },
      );
      message.success('Abbonamento modificato con successo!');
    },
  });
};

async function deleteSubscription(subscriptionId: number) {
  const response = await commands.deleteSubscription(subscriptionId);
  if (response.status === 'error') {
    throw new Error(response.error);
  }
  return response.data;
}

export const useDeleteSubscription = (customer_id: number) => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: (subscriptionId: number) => deleteSubscription(subscriptionId),
    onSuccess: async (_, subscriptionId) => {
      queryClient.setQueryData(
        customersQueryOptions.queryKey,
        (oldCustomers) => {
          const idx = (oldCustomers || []).findIndex(
            ({ customer }) => customer.id === customer_id,
          );
          if (idx === -1) return oldCustomers;
          const newCustomers = [...(oldCustomers || [])];
          newCustomers[idx] = {
            customer: newCustomers[idx].customer,
            subscriptions: newCustomers[idx].subscriptions.filter(
              (sub) => sub.id !== subscriptionId,
            ),
          };
          return newCustomers;
        },
      );

      message.success('Abbonamento eliminato con successo');
    },
  });
};

async function fetchCustomers() {
  const customersMsg = await commands.customers();
  if (customersMsg.status === 'error') {
    throw new Error(customersMsg.error);
  }
  return customersMsg.data;
}

export const customersQueryOptions = queryOptions({
  queryFn: fetchCustomers,
  queryKey: ['customers'],
});

export const useCustomers = () => useQuery(customersQueryOptions);

export const useCustomer = (id: number) => {
  const { data: customers, isPending, isError } = useCustomers();

  return {
    data: (customers || []).find(({ customer }) => customer.id === id) || null,
    isPending,
    isError,
  };
};

async function createCustomer(req: CreateCustomerDTO) {
  const response = await commands.createCustomer(req);
  if (response.status === 'error') {
    throw new Error(response.error);
  }
  return response.data;
}

export const useCreateCustomer = () => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: createCustomer,
    onSuccess: async (customer) => {
      queryClient.setQueryData(
        customersQueryOptions.queryKey,
        (oldCustomers) => {
          if (oldCustomers === undefined) return undefined;

          return [...oldCustomers, { customer, subscriptions: [] }];
        },
      );
      message.success('Utente creato con successo!');
    },
    onError: () => message.error('Errore durante la creazione del cliente'),
  });
};

async function editCustomer(req: EditCustomerDTO) {
  const response = await commands.editCustomer(req);
  if (response.status === 'error') {
    throw new Error(response.error);
  }
  return response.data;
}

export const useEditCustomer = () => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: editCustomer,
    onSuccess: async (customer) => {
      queryClient.setQueryData(
        customersQueryOptions.queryKey,
        (oldCustomers) => {
          if (oldCustomers === undefined) return undefined;

          return oldCustomers.map((data) =>
            data.customer.id === customer.id
              ? { customer, subscriptions: data.subscriptions }
              : data,
          );
        },
      );
      message.success('Utente modificato con successo!');
    },
    onError: () => message.error('Errore durante la modifica del cliente'),
  });
};

async function editCustomerMedicalCertificate(
  customer_id: number,
  medical_certificate_valid_until: string | null,
) {
  const response = await commands.editCustomerMedicalCertificate(
    customer_id,
    medical_certificate_valid_until,
  );
  if (response.status === 'error') {
    throw new Error(response.error);
  }
  return response.data;
}

export const useEditCustomerMedicalCertificate = (customer_id: number) => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: ({
      medical_certificate_valid_until,
    }: {
      medical_certificate_valid_until: string | null;
    }) =>
      editCustomerMedicalCertificate(
        customer_id,
        medical_certificate_valid_until,
      ),
    onSuccess: async (customer) => {
      queryClient.setQueryData(
        customersQueryOptions.queryKey,
        (oldCustomers) => {
          if (oldCustomers === undefined) return undefined;

          return oldCustomers.map((data) =>
            data.customer.id === customer.id
              ? { customer, subscriptions: data.subscriptions }
              : data,
          );
        },
      );
      message.success('Utente modificato con successo!');
    },
    onError: () => message.error('Errore durante la modifica del cliente'),
  });
};

async function editCustomerGymProgramNumber(
  customer_id: number,
  gym_program_number: string | null,
) {
  const response = await commands.editCustomerGymProgramNumber(
    customer_id,
    gym_program_number,
  );
  if (response.status === 'error') {
    throw new Error(response.error);
  }
  return response.data;
}

export const useEditCustomerGymProgramNumber = (customer_id: number) => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: ({
      gym_program_number,
    }: {
      gym_program_number: string | null;
    }) => editCustomerGymProgramNumber(customer_id, gym_program_number),
    onSuccess: async (customer) => {
      queryClient.setQueryData(
        customersQueryOptions.queryKey,
        (oldCustomers) => {
          if (oldCustomers === undefined) return undefined;

          return oldCustomers.map((data) =>
            data.customer.id === customer.id
              ? { customer, subscriptions: data.subscriptions }
              : data,
          );
        },
      );
      message.success('Utente modificato con successo!');
    },
    onError: () => message.error('Errore durante la modifica del cliente'),
  });
};

async function editCustomerRulesAndPrivacyAccepted(
  customer_id: number,
  rules_and_privacy_accepted: boolean,
) {
  const response = await commands.editCustomerRulesAndPrivacyAccepted(
    customer_id,
    rules_and_privacy_accepted,
  );
  if (response.status === 'error') {
    throw new Error(response.error);
  }
  return response.data;
}

export const useEditCustomerRulesAndPrivacy = (customer_id: number) => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: ({
      rules_and_privacy_accepted,
    }: {
      rules_and_privacy_accepted: boolean;
    }) =>
      editCustomerRulesAndPrivacyAccepted(
        customer_id,
        rules_and_privacy_accepted,
      ),
    onSuccess: async (customer) => {
      queryClient.setQueryData(
        customersQueryOptions.queryKey,
        (oldCustomers) => {
          if (oldCustomers === undefined) return undefined;

          return oldCustomers.map((data) =>
            data.customer.id === customer.id
              ? { customer, subscriptions: data.subscriptions }
              : data,
          );
        },
      );
      message.success('Utente modificato con successo!');
    },
    onError: () => message.error('Errore durante la modifica del cliente'),
  });
};

async function deleteCustomer(customer_id: number) {
  const response = await commands.deleteCustomer(customer_id);
  if (response.status === 'error') {
    throw new Error(response.error);
  }
  return response.data;
}

export const useDeleteCustomer = (customer_id: number) => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: () => deleteCustomer(customer_id),
    onSuccess: () => {
      queryClient.setQueryData(
        customersQueryOptions.queryKey,
        (oldCustomers) => {
          if (oldCustomers === undefined) return undefined;

          return oldCustomers.filter(
            (data) => data.customer.id !== customer_id,
          );
        },
      );
      message.success('Utente eliminato con successo!');
    },
    onError: () => message.error("Errore durante l'eliminazione del cliente"),
  });
};

const customerImageOptions = ({
  fiscal_code,
  first_name,
  last_name,
}: CustomerDTO) =>
  queryOptions({
    queryKey: ['customerImage', fiscal_code],
    queryFn: async () => {
      const filename = fiscal_code ? fiscal_code : `${first_name}_${last_name}`;

      const array = await readFile(`dati/foto_iscritti/${filename}`, {
        baseDir: BaseDirectory.AppData,
      });

      if (!array) return;

      return URL.createObjectURL(
        new Blob([array.buffer as BlobPart], { type: 'image' }),
      );
    },
  });

export const useCustomerImage = (customer: CustomerDTO) =>
  useQuery(customerImageOptions(customer));

export const useEditCustomerImage = (customer: CustomerDTO) => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: async (origFilePath: string) => {
      if (
        !(await exists('dati/foto_iscritti', {
          baseDir: BaseDirectory.AppData,
        }))
      ) {
        await mkdir('dati/foto_iscritti', {
          baseDir: BaseDirectory.AppData,
          recursive: true,
        });
      }

      const filename = customer.fiscal_code
        ? customer.fiscal_code
        : `${customer.first_name}_${customer.last_name}`;

      await copyFile(origFilePath, `dati/foto_iscritti/${filename}`, {
        toPathBaseDir: BaseDirectory.AppData,
      });

      await queryClient.invalidateQueries(customerImageOptions(customer));

      await message.success('Immagine caricata con successo!');
    },
  });
};

export const useRemoveCustomerImage = (customer: CustomerDTO) => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: async () => {
      const filename = customer.fiscal_code
        ? customer.fiscal_code
        : `${customer.first_name}_${customer.last_name}`;

      if (
        !(await exists(`dati/foto_iscritti/${filename}`, {
          baseDir: BaseDirectory.AppData,
        }))
      ) {
        return;
      }

      await remove(`dati/foto_iscritti/${filename}`, {
        baseDir: BaseDirectory.AppData,
      });

      queryClient.removeQueries(customerImageOptions(customer));

      await message.success('Immagine rimossa con successo!');
    },
  });
};
