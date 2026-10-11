import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { App as AntdApp } from 'antd';
import { commands, type SubscriptionTypeDTO } from '@/bindings';

const fetchSubscriptionTypes = async () => {
  const resp = await commands.subscriptionTypes();
  if (resp.status === 'error') {
    throw new Error(resp.error);
  }
  return resp.data;
};

export const subscriptionTypesQueryOptions = queryOptions({
  queryKey: ['subscriptionTypes'],
  queryFn: fetchSubscriptionTypes,
});

export const useSubscriptionTypes = () =>
  useQuery(subscriptionTypesQueryOptions);

const createSubscriptionType = async ({
  title,
  can_have_days,
}: {
  title: string;
  can_have_days: boolean;
}) => {
  const resp = await commands.createSubscriptionType(title, can_have_days);
  if (resp.status === 'error') {
    throw new Error(resp.error);
  }
  return resp.data;
};

export const useCreateSubscriptionType = () => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: createSubscriptionType,
    onSuccess: () => {
      queryClient.invalidateQueries(subscriptionTypesQueryOptions);
      message.success('Tipo di abbonamento creato con successo');
    },
    onError: () => {
      message.error('Errore durante la creazione del tipo di abbonamento');
    },
  });
};

const editSubscriptionType = async (req: SubscriptionTypeDTO) => {
  const resp = await commands.editSubscriptionType(req);
  if (resp.status === 'error') {
    throw new Error(resp.error);
  }
  return resp.data;
};

export const useEditSubscriptionType = () => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: editSubscriptionType,
    onSuccess: () => {
      queryClient.invalidateQueries(subscriptionTypesQueryOptions);
      message.success('Tipo di abbonamento modificato con successo');
    },
    onError: () => {
      message.error('Errore durante la modifica del tipo di abbonamento');
    },
  });
};

const deleteSubscriptionType = async (id: number) => {
  const resp = await commands.deleteSubscriptionType(id);
  if (resp.status === 'error') {
    throw new Error(resp.error);
  }
  return resp.data;
};

export const useDeleteSubscriptionType = () => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: deleteSubscriptionType,
    onSuccess: () => {
      queryClient.invalidateQueries(subscriptionTypesQueryOptions);
      message.success('Tipo di abbonamento eliminato con successo');
    },
    onError: () => {
      message.error("Errore durante l'eliminazione del tipo di abbonamento");
    },
  });
};
