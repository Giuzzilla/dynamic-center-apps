import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { App as AntdApp } from 'antd';
import { commands, type GadgetTypeDTO } from '@/bindings';
import { customersQueryKey } from './collections';

const fetchGadgetTypes = async () => {
  const resp = await commands.gadgetTypes();
  if (resp.status === 'error') {
    throw new Error(resp.error);
  }
  return resp.data;
};

export const gadgetTypesQueryOptions = queryOptions({
  queryKey: ['gadgetTypes'],
  queryFn: fetchGadgetTypes,
});

export const useGadgetTypes = () => useQuery(gadgetTypesQueryOptions);

const fetchCustomerGadgets = async ({ customerId }: { customerId: number }) => {
  const resp = await commands.customerGadgets(customerId);
  if (resp.status === 'error') {
    throw new Error(resp.error);
  }
  return resp.data;
};

export const customerGadgetsQueryOptions = (customerId: number) =>
  queryOptions({
    queryKey: ['customerGadgets', customerId],
    queryFn: () => fetchCustomerGadgets({ customerId }),
  });

export const useCustomerGadgets = (customerId: number) =>
  useQuery(customerGadgetsQueryOptions(customerId));

const createGadgetType = async ({ name }: { name: string }) => {
  const resp = await commands.createGadgetType(name);
  if (resp.status === 'error') {
    throw new Error(resp.error);
  }
  return resp.data;
};

export const useCreateGadgetType = () => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: createGadgetType,
    onSuccess: () => {
      queryClient.invalidateQueries(gadgetTypesQueryOptions);
      message.success('Tipo di gadget creato con successo');
    },
    onError: () => {
      message.error('Errore durante la creazione del tipo di gadget');
    },
  });
};

const editGadgetType = async ({ id, name }: GadgetTypeDTO) => {
  const resp = await commands.editGadgetType(id, name);
  if (resp.status === 'error') {
    throw new Error(resp.error);
  }
  return resp.data;
};

export const useEditGadgetType = () => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: editGadgetType,
    onSuccess: () => {
      queryClient.invalidateQueries(gadgetTypesQueryOptions);
      message.success('Tipo di gadget modificato con successo');
    },
    onError: () => {
      message.error('Errore durante la modifica del tipo di gadget');
    },
  });
};

const deleteGadgetType = async (id: number) => {
  const resp = await commands.deleteGadgetType(id);
  if (resp.status === 'error') {
    throw new Error(resp.error);
  }
  return resp.data;
};

export const useDeleteGadgetType = () => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: deleteGadgetType,
    onSuccess: () => {
      queryClient.invalidateQueries(gadgetTypesQueryOptions);
      message.success('Tipo di gadget eliminato con successo');
    },
    onError: () => {
      message.error("Errore durante l'eliminazione del tipo di gadget");
    },
  });
};

const assignGadget = async ({
  customer_id,
  gadget_id,
  assign,
}: {
  customer_id: number;
  gadget_id: number;
  assign: boolean;
}) => {
  const resp = await commands.assignGadgetType(customer_id, gadget_id, assign);
  if (resp.status === 'error') {
    throw new Error(resp.error);
  }
  return resp.data;
};

export const useAssignGadget = (customer_id: number) => {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();

  return useMutation({
    mutationFn: ({
      gadget,
      assign,
    }: {
      gadget: GadgetTypeDTO;
      assign: boolean;
    }) => assignGadget({ customer_id, gadget_id: gadget.id, assign }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersQueryKey });
      queryClient.invalidateQueries(customerGadgetsQueryOptions(customer_id));

      message.success('Gadget assegnato con successo');
    },
    onError: () => {
      message.error("Errore durante l'assegnazione del gadget");
    },
  });
};
