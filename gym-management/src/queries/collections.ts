import { queryCollectionOptions } from '@tanstack/query-db-collection';
import { BasicIndex, createCollection } from '@tanstack/react-db';
import { commands } from '@/bindings';
import { queryClient } from '@/query-client';

type CommandResult<T> =
  | { status: 'ok'; data: T }
  | { status: 'error'; error: string };

export async function unwrap<T>(result: Promise<CommandResult<T>>) {
  const response = await result;
  if (response.status === 'error') {
    throw new Error(response.error);
  }
  return response.data;
}

export const customersQueryKey = ['customers'];
export const subscriptionsQueryKey = ['subscriptions'];

export const subscriptionsCollection = createCollection(
  queryCollectionOptions({
    id: 'subscriptions',
    queryKey: subscriptionsQueryKey,
    queryFn: () => unwrap(commands.subscriptions()),
    queryClient,
    getKey: (subscription) => subscription.id,
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    onUpdate: async ({ transaction, collection }) => {
      for (const { modified } of transaction.mutations) {
        collection.utils.writeUpdate(
          await unwrap(
            commands.editSubscription({
              id: modified.id,
              start: modified.start,
              end: modified.end,
              price: modified.price,
              paid: modified.paid,
              days: modified.days,
              offer_name: modified.offer_name,
              skip_july_option: modified.skip_july_option,
            }),
          ),
        );
      }
      return { refetch: false };
    },
    onDelete: async ({ transaction, collection }) => {
      for (const { key } of transaction.mutations) {
        await unwrap(commands.deleteSubscription(key));
        collection.utils.writeDelete(key);
      }
      return { refetch: false };
    },
  }),
);

export const customersCollection = createCollection(
  queryCollectionOptions({
    id: 'customers',
    queryKey: customersQueryKey,
    queryFn: () => unwrap(commands.customers()),
    queryClient,
    getKey: (customer) => customer.id,
    onUpdate: async ({ transaction, collection }) => {
      for (const { modified } of transaction.mutations) {
        collection.utils.writeUpdate(
          await unwrap(
            commands.editCustomer({
              id: modified.id,
              first_name: modified.first_name,
              last_name: modified.last_name,
              fiscal_code: modified.fiscal_code,
              email: modified.email,
              phone_number: modified.phone_number,
              nickname: modified.nickname,
              registered_on: modified.registered_on,
              address: modified.address,
              postal_code: modified.postal_code,
              city: modified.city,
              birth_date: modified.birth_date,
              hidden: modified.hidden,
              medical_certificate_valid_until:
                modified.medical_certificate_valid_until,
              gym_program_number: modified.gym_program_number,
              rules_and_privacy_accepted: modified.rules_and_privacy_accepted,
            }),
          ),
        );
      }
      return { refetch: false };
    },
    onDelete: async ({ transaction, collection }) => {
      for (const { key } of transaction.mutations) {
        await unwrap(commands.deleteCustomer(key));
        subscriptionsCollection.utils.writeDelete(
          subscriptionsCollection.toArray
            .filter((subscription) => subscription.customer_id === key)
            .map((subscription) => subscription.id),
        );
        collection.utils.writeDelete(key);
      }
      return { refetch: false };
    },
  }),
);

const createNotesCollection = (customerId: number) =>
  createCollection(
    queryCollectionOptions({
      id: `customerNotes-${customerId}`,
      queryKey: ['customerNotes', customerId],
      queryFn: () => unwrap(commands.customerNotes(customerId)),
      queryClient,
      getKey: (note) => note.id,
      onUpdate: async ({ transaction, collection }) => {
        for (const { key, modified } of transaction.mutations) {
          collection.utils.writeUpdate(
            await unwrap(commands.editNote(key, modified.note)),
          );
        }
        return { refetch: false };
      },
      onDelete: async ({ transaction, collection }) => {
        for (const { key } of transaction.mutations) {
          await unwrap(commands.deleteNote(key));
          collection.utils.writeDelete(key);
        }
        return { refetch: false };
      },
    }),
  );

const notesCollections = new Map<
  number,
  ReturnType<typeof createNotesCollection>
>();

export function notesCollection(customerId: number) {
  let collection = notesCollections.get(customerId);
  if (!collection) {
    collection = createNotesCollection(customerId);
    notesCollections.set(customerId, collection);
  }
  return collection;
}
