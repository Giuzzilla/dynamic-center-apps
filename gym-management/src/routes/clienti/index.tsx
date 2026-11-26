import { createFileRoute, useRouter } from '@tanstack/react-router';
import { Button, Input, Modal, Segmented } from 'antd';
import { CalendarClock, HeartPulse, Loader, PlusIcon } from 'lucide-react';
import { useState } from 'react';
import type { CustomerDTO } from '@/bindings';
import { CreateCustomerForm } from '@/components/create-customer-form';
import {
  CustomersTable,
  getCertificateExpiryStatus,
  getSubscriptionExpiryStatus,
} from '@/components/customers-table';
import {
  type ExpiryFilter,
  ExpiryFilterButton,
} from '@/components/expiry-filter-button';
import { useStore } from '@/hooks/use-store';
import { preloadCustomers, useCustomers } from '@/queries/customers';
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
    await preloadCustomers();
  },
  validateSearch: (search?: Record<string, unknown>) => {
    const searchText = search?.searchText as string;
    return { searchText: searchText || null } as { searchText?: string | null };
  },
});

export default function Clienti() {
  const { searchText } = Route.useSearch();
  const router = useRouter();

  const showHidden = useStore((state) => state.showHidden);
  const visibleCount = useStore((state) => state.currentCustomerIds.length);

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

  const [certificateFilter, setCertificateFilter] = useState<ExpiryFilter>({
    expiring: false,
    expired: false,
  });
  const [subscriptionFilter, setSubscriptionFilter] = useState<ExpiryFilter>({
    expiring: false,
    expired: false,
  });

  const subscriptionTypeFilter =
    subTypes?.find((type) => type.id === filter.subscriptionType) ?? null;

  const customers = (allCustomers ?? []).filter(
    ({ customer, subscriptions }) => {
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
    },
  );

  const certificateStatuses = customers.map(getCertificateExpiryStatus);
  const subscriptionStatuses = customers.map((record) =>
    getSubscriptionExpiryStatus(record, subscriptionTypeFilter),
  );

  const matches = (
    filter: ExpiryFilter,
    status: 'expiring' | 'expired' | null,
  ) =>
    (!filter.expiring && !filter.expired) ||
    (status !== null && filter[status]);

  const tableCustomers = customers.filter(
    (_, index) =>
      matches(certificateFilter, certificateStatuses[index]) &&
      matches(subscriptionFilter, subscriptionStatuses[index]),
  );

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
          <em className="text-gray-500 text-lg">({visibleCount})</em>
          <div className="grow">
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
        <div className="flex items-center justify-between">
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
          <div className="flex items-center gap-8 pr-2">
            <ExpiryFilterButton
              title="Certificati medici"
              note="Solo clienti con un abbonamento attivo"
              icon={<HeartPulse />}
              expiringCount={
                certificateStatuses.filter((status) => status === 'expiring')
                  .length
              }
              expiredCount={
                certificateStatuses.filter((status) => status === 'expired')
                  .length
              }
              value={certificateFilter}
              onChange={setCertificateFilter}
            />
            <ExpiryFilterButton
              title="Abbonamenti"
              note="Esclusi gli abbonamenti scaduti da più di 15 giorni"
              icon={<CalendarClock />}
              expiringCount={
                subscriptionStatuses.filter((status) => status === 'expiring')
                  .length
              }
              expiredCount={
                subscriptionStatuses.filter((status) => status === 'expired')
                  .length
              }
              value={subscriptionFilter}
              onChange={setSubscriptionFilter}
            />
          </div>
        </div>
        <div className="container mx-auto">
          <CustomersTable
            customers={tableCustomers}
            subscriptionTypeFilter={subscriptionTypeFilter}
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
