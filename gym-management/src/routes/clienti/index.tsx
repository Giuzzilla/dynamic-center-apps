import { createFileRoute, useRouter } from '@tanstack/react-router';
import { Button, Input, Modal, Segmented } from 'antd';
import { Loader, PlusIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CustomerDTO } from '@/bindings';
import { CreateCustomerForm } from '@/components/create-customer-form';
import { CustomersTable } from '@/components/customers-table';
import { useStore } from '@/hooks/use-store';
import { customersQueryOptions, useCustomers } from '@/queries/customers';
import {
  subscriptionTypesQueryOptions,
  useSubscriptionTypes,
} from '@/queries/subscription_types';
import { queryClient } from '@/query-client';
import '../../styles/index.css';

export const Route = createFileRoute('/clienti/')({
  component: Clienti,
  loader: async () => {
    await queryClient.ensureQueryData(subscriptionTypesQueryOptions);
    await queryClient.ensureQueryData(customersQueryOptions);
  },
  validateSearch: (search?: Record<string, unknown>) => {
    const searchText = search?.searchText as string;
    return { searchText: searchText || null } as { searchText?: string | null };
  },
});

export default function Clienti() {
  const { searchText } = Route.useSearch();
  const router = useRouter();

  const { showHidden, currentCustomers } = useStore();

  const { data: allCustomers, isPending, isError } = useCustomers();
  const [createCustomerModalVisible, setCreateCustomerModalVisible] =
    useState(false);

  const {
    data: subTypes,
    isPending: isPendingSubTypes,
    isError: isErrorSubTypes,
  } = useSubscriptionTypes();

  const [filter, setFilter] = useState<{
    text: string;
    subscriptionType: number | null;
  }>({
    text: searchText || '',
    subscriptionType: subTypes ? subTypes[0].id : 1,
  });

  const customers = useMemo(() => {
    if (!allCustomers) return [];
    return allCustomers.filter(({ customer, subscriptions }) => {
      const { text, subscriptionType } = filter;

      const otherConditions =
        (customer.first_name.toLowerCase().includes(text.toLowerCase()) ||
          customer.last_name.toLowerCase().includes(text.toLowerCase()) ||
          `${customer.first_name} ${customer.last_name}`
            .toLowerCase()
            .includes(text.toLowerCase()) ||
          `${customer.last_name} ${customer.first_name}`
            .toLowerCase()
            .includes(text.toLowerCase()) ||
          customer.fiscal_code?.toLowerCase().includes(text.toLowerCase())) &&
        (showHidden || !customer.hidden);

      if (subscriptionType === null) {
        return subscriptions.length === 0 && otherConditions;
      }

      return (
        subscriptions
          .map((sub) => sub.subscription_type_id)
          .includes(subscriptionType) && otherConditions
      );
    });
  }, [allCustomers, filter, showHidden]);

  if (isPending || isPendingSubTypes) {
    return <Loader />;
  }

  if (isError || isErrorSubTypes) {
    return 'Errore nel caricare gli utenti, chiedere a Giulio';
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <h1>Clienti</h1>
          <em className="text-gray-500 text-lg">({currentCustomers.length})</em>
          <div className="flex-grow">
            <Button
              onClick={() => setCreateCustomerModalVisible(true)}
              type="primary"
              size="large"
            >
              <PlusIcon />
              Crea
            </Button>
          </div>
          <Input
            placeholder="Cerca un cliente"
            allowClear
            size="large"
            className="w-72"
            defaultValue={searchText || ''}
            onChange={(e) => {
              setFilter({ ...filter, text: e.target.value });
            }}
          />
        </div>
        <div>
          <Segmented
            size="large"
            options={[
              ...subTypes.map((type) => ({
                label: type.title,
                value: type.id,
              })),
              { label: 'No abbonamento', value: null },
            ]}
            defaultValue={subTypes[0]?.id || 1}
            onChange={(value) =>
              setFilter({ ...filter, subscriptionType: value })
            }
          />
        </div>
        <div className="container mx-auto">
          <CustomersTable
            customers={customers}
            subscriptionTypeFilter={
              subTypes.find((type) => type.id === filter.subscriptionType) ||
              null
            }
          />
        </div>
      </div>
      <Modal
        open={createCustomerModalVisible}
        footer={null}
        onCancel={() => setCreateCustomerModalVisible(false)}
        title="Crea un nuovo cliente"
        width={1000}
      >
        <CreateCustomerForm
          onComplete={async ({ customer }: { customer: CustomerDTO }) => {
            setCreateCustomerModalVisible(false);
            await router.navigate({
              to: `/clienti/${customer.id}`,
            });
          }}
        />
      </Modal>
    </>
  );
}
