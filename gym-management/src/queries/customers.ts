import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { App as AntdApp } from 'antd';
import { type CreateCustomerDTO, commands } from '@/bindings';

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
  const { data: customers } = useCustomers();

  return useQuery({
    queryFn: () => {
      if (!customers) {
        throw new Error('Customers data not available');
      }
      return customers.find(({ customer }) => customer.id === id) || null;
    },
    queryKey: ['customer', id],
    enabled: !!customers,
  });
};

export const useCreateCustomer = () => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: (user: CreateCustomerDTO) => commands.createCustomer(user),
    onSuccess: async (customer) => {
      await queryClient.invalidateQueries(customersQueryOptions);

      if (customer.status === 'error') {
        message.error('Errore durante la creazione del cliente');
        return;
      }
      message.success('Utente creato con successo!');
    },
  });
};
