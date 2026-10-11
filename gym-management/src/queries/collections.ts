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

export const customersCollection = createCollection(
  queryCollectionOptions({
    id: 'customers',
    queryKey: customersQueryKey,
    queryFn: () => unwrap(commands.customers()),
    queryClient,
    getKey: (customer) => customer.id,
  }),
);

export const subscriptionsCollection = createCollection(
  queryCollectionOptions({
    id: 'subscriptions',
    queryKey: subscriptionsQueryKey,
    queryFn: () => unwrap(commands.subscriptions()),
    queryClient,
    getKey: (subscription) => subscription.id,
    // Subscriptions are joined to customers by customer_id
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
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
