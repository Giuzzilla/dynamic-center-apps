import { eq, toArray, useLiveQuery } from '@tanstack/react-db';
import { queryOptions, useMutation, useQuery } from '@tanstack/react-query';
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
  type SubscriptionDTO,
} from '@/bindings';
import { queryClient } from '@/query-client';
import {
  customersCollection,
  notesCollection,
  subscriptionsCollection,
  unwrap,
} from './collections';

export type CustomerWithSubscriptions = {
  customer: CustomerDTO;
  subscriptions: SubscriptionDTO[];
};

export const useNotes = (customerId: number) => {
  const { data, isLoading } = useLiveQuery({
    query: (q) =>
      q
        .from({ note: notesCollection(customerId) })
        .orderBy(({ note }) => note.created_at, 'desc')
        .orderBy(({ note }) => note.id, 'desc'),
  });

  return { data, isPending: isLoading };
};

export const useCreateNote = (customerId: number) => {
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: async ({ note }: { note: string }) => {
      const response = await commands.createNote(customerId, note);
      if (response.status === 'error') {
        alert(response.error);
        throw new Error(response.error);
      }
      notesCollection(customerId).utils.writeInsert(response.data);
    },
    onSuccess: () => {
      message.success('Nota aggiunta con successo!');
    },
    onError: (error) => {
      message.error(error.message);
    },
  });
};

export const useEditNote = (customerId: number) => {
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: async ({ noteId, note }: { noteId: number; note: string }) =>
      notesCollection(customerId).utils.writeUpdate(
        await unwrap(commands.editNote(noteId, note)),
      ),
    onSuccess: () => {
      message.success('Nota modificata con successo!');
    },
    onError: (error) => {
      message.error(error.message);
    },
  });
};

export const useDeleteNote = (customerId: number) => {
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: async (noteId: number) => {
      await unwrap(commands.deleteNote(noteId));
      notesCollection(customerId).utils.writeDelete(noteId);
    },
    onSuccess: () => {
      message.success('Nota eliminata con successo');
    },
  });
};

export const useCreateSubscription = () => {
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: async (req: CreateSubscriptionDTO) =>
      subscriptionsCollection.utils.writeInsert(
        await unwrap(commands.createSubscription(req)),
      ),
    onSuccess: () => {
      message.success('Abbonamento aggiunto con successo!');
    },
  });
};

export const useEditSubscription = () => {
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: async (req: EditSubscriptionDTO) =>
      subscriptionsCollection.utils.writeUpdate(
        await unwrap(commands.editSubscription(req)),
      ),
    onSuccess: () => {
      message.success('Abbonamento modificato con successo!');
    },
  });
};

export const useDeleteSubscription = () => {
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: async (subscriptionId: number) => {
      await unwrap(commands.deleteSubscription(subscriptionId));
      subscriptionsCollection.utils.writeDelete(subscriptionId);
    },
    onSuccess: () => {
      message.success('Abbonamento eliminato con successo');
    },
  });
};

export const preloadCustomers = () =>
  Promise.all([
    customersCollection.preload(),
    subscriptionsCollection.preload(),
  ]);

export const useCustomers = () => {
  const { data, isLoading, isError } = useLiveQuery({
    query: (q) =>
      q
        .from({ customer: customersCollection })
        .orderBy(({ customer }) => customer.id, 'asc')
        .select(({ customer }) => ({
          customer,
          subscriptions: toArray(
            q
              .from({ subscription: subscriptionsCollection })
              .where(({ subscription }) =>
                eq(subscription.customer_id, customer.id),
              )
              .orderBy(({ subscription }) => subscription.id, 'asc'),
          ),
        })),
  });

  return {
    data: isLoading ? undefined : data,
    isPending: isLoading,
    isError,
  };
};

export const useCustomer = (id: number) => {
  const { data: customers, isPending, isError } = useCustomers();

  return {
    data: customers?.find(({ customer }) => customer.id === id) ?? null,
    isPending,
    isError,
  };
};

export const useCreateCustomer = () => {
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: async (req: CreateCustomerDTO) => {
      const customer = await unwrap(commands.createCustomer(req));
      customersCollection.utils.writeInsert(customer);
      return customer;
    },
    onSuccess: () => {
      message.success('Utente creato con successo!');
    },
    onError: () => {
      message.error('Errore durante la creazione del cliente');
    },
  });
};

const useCustomerUpdate = <TVariables>(
  update: (variables: TVariables) => ReturnType<typeof commands.editCustomer>,
) => {
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: async (variables: TVariables) => {
      const customer = await unwrap(update(variables));
      customersCollection.utils.writeUpdate(customer);
      return customer;
    },
    onSuccess: () => {
      message.success('Utente modificato con successo!');
    },
    onError: () => {
      message.error('Errore durante la modifica del cliente');
    },
  });
};

export const useEditCustomer = () =>
  useCustomerUpdate((req: EditCustomerDTO) => commands.editCustomer(req));

export const useEditCustomerMedicalCertificate = (customer_id: number) =>
  useCustomerUpdate(
    ({
      medical_certificate_valid_until,
    }: {
      medical_certificate_valid_until: string | null;
    }) =>
      commands.editCustomerMedicalCertificate(
        customer_id,
        medical_certificate_valid_until,
      ),
  );

export const useEditCustomerGymProgramNumber = (customer_id: number) =>
  useCustomerUpdate(
    ({ gym_program_number }: { gym_program_number: string | null }) =>
      commands.editCustomerGymProgramNumber(customer_id, gym_program_number),
  );

export const useEditCustomerRulesAndPrivacy = (customer_id: number) =>
  useCustomerUpdate(
    ({ rules_and_privacy_accepted }: { rules_and_privacy_accepted: boolean }) =>
      commands.editCustomerRulesAndPrivacyAccepted(
        customer_id,
        rules_and_privacy_accepted,
      ),
  );

export const useDeleteCustomer = (customer_id: number) => {
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: async () => {
      await unwrap(commands.deleteCustomer(customer_id));
      // The database cascades the delete to the customer's subscriptions
      subscriptionsCollection.utils.writeDelete(
        subscriptionsCollection.toArray
          .filter((subscription) => subscription.customer_id === customer_id)
          .map((subscription) => subscription.id),
      );
      customersCollection.utils.writeDelete(customer_id);
    },
    onSuccess: () => {
      message.success('Utente eliminato con successo!');
    },
    onError: () => {
      message.error("Errore durante l'eliminazione del cliente");
    },
  });
};

const imageFileName = (customer: CustomerDTO) => {
  return customer.fiscal_code
    ? customer.fiscal_code
    : `${customer.first_name}_${customer.last_name}`;
};

const customerImageOptions = (customer: CustomerDTO) =>
  queryOptions({
    queryKey: ['customerImage', imageFileName(customer)],
    queryFn: async () => {
      const filename = imageFileName(customer);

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

      const filename = imageFileName(customer);

      await copyFile(origFilePath, `dati/foto_iscritti/${filename}`, {
        toPathBaseDir: BaseDirectory.AppData,
      });

      await queryClient.invalidateQueries(customerImageOptions(customer));

      message.success('Immagine caricata con successo!');
    },
  });
};

export const useRemoveCustomerImage = (customer: CustomerDTO) => {
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: async () => {
      const filename = imageFileName(customer);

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

      message.success('Immagine rimossa con successo!');
    },
  });
};
