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
    mutationFn: ({ noteId, note }: { noteId: number; note: string }) =>
      notesCollection(customerId)
        .update(noteId, (draft) => {
          draft.note = note;
        })
        .when('settled'),
    onSuccess: () => {
      message.success('Nota modificata con successo!');
    },
    onError: () => {
      message.error('Errore durante la modifica della nota');
    },
  });
};

export const useDeleteNote = (customerId: number) => {
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: (noteId: number) =>
      notesCollection(customerId)
        .delete(noteId, { optimistic: false })
        .when('settled'),
    onSuccess: () => {
      message.success('Nota eliminata con successo');
    },
    onError: () => {
      message.error("Errore durante l'eliminazione della nota");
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
    mutationFn: ({ id, ...changes }: EditSubscriptionDTO) =>
      subscriptionsCollection
        .update(id, (draft) => {
          Object.assign(draft, changes);
        })
        .when('settled'),
    onSuccess: () => {
      message.success('Abbonamento modificato con successo!');
    },
    onError: () => {
      message.error("Errore durante la modifica dell'abbonamento");
    },
  });
};

export const useDeleteSubscription = () => {
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: (subscriptionId: number) =>
      subscriptionsCollection
        .delete(subscriptionId, { optimistic: false })
        .when('settled'),
    onSuccess: () => {
      message.success('Abbonamento eliminato con successo');
    },
    onError: () => {
      message.error("Errore durante l'eliminazione dell'abbonamento");
    },
  });
};

export const preloadCustomers = () =>
  Promise.all([
    customersCollection.preload(),
    subscriptionsCollection.preload(),
  ]);

export const useCustomers = () => {
  const { data, isLoading, isLoadingError, isCrashed } = useLiveQuery({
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
    isError: isLoadingError || isCrashed,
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

type CustomerChanges = Partial<
  Pick<
    CustomerDTO,
    | 'first_name'
    | 'last_name'
    | 'fiscal_code'
    | 'email'
    | 'phone_number'
    | 'nickname'
    | 'registered_on'
    | 'address'
    | 'postal_code'
    | 'city'
    | 'birth_date'
    | 'medical_certificate_valid_until'
    | 'gym_program_number'
    | 'rules_and_privacy_accepted'
  >
>;

const useCustomerUpdate = <TVariables>(
  toUpdate: (variables: TVariables) => { id: number; changes: CustomerChanges },
) => {
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: async (variables: TVariables) => {
      const { id, changes } = toUpdate(variables);
      await customersCollection
        .update(id, (draft) => {
          Object.assign(draft, changes);
        })
        .when('settled');

      const customer = customersCollection.get(id);
      if (!customer) throw new Error('Cliente non trovato');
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
  useCustomerUpdate((customer: CustomerDTO) => ({
    id: customer.id,
    changes: {
      first_name: customer.first_name,
      last_name: customer.last_name,
      fiscal_code: customer.fiscal_code,
      email: customer.email,
      phone_number: customer.phone_number,
      nickname: customer.nickname,
      registered_on: customer.registered_on,
      address: customer.address,
      postal_code: customer.postal_code,
      city: customer.city,
      birth_date: customer.birth_date,
    },
  }));

export const useEditCustomerMedicalCertificate = (id: number) =>
  useCustomerUpdate(
    (changes: { medical_certificate_valid_until: string | null }) => ({
      id,
      changes,
    }),
  );

export const useEditCustomerGymProgramNumber = (id: number) =>
  useCustomerUpdate((changes: { gym_program_number: string | null }) => ({
    id,
    changes,
  }));

export const useEditCustomerRulesAndPrivacy = (id: number) =>
  useCustomerUpdate((changes: { rules_and_privacy_accepted: boolean }) => ({
    id,
    changes,
  }));

export const useDeleteCustomer = (customer_id: number) => {
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: () =>
      customersCollection
        .delete(customer_id, { optimistic: false })
        .when('settled'),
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
