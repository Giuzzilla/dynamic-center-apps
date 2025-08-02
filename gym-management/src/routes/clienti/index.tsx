import '../../styles/index.css';
import { createFileRoute, useRouter } from '@tanstack/react-router';
import { Button, Input, Modal } from 'antd';
import { Loader, PlusIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CustomerDTO } from '@/bindings';
import { CreateCustomerForm } from '@/components/create-customer-form';
import { CustomersTable } from '@/components/customers-table';
import { queryClient } from '@/main';
import { customersQueryOptions, useCustomers } from '@/queries/customers';

export const Route = createFileRoute('/clienti/')({
  component: Clienti,
  loader: () => {
    queryClient.ensureQueryData(customersQueryOptions);
  },
});

export default function Clienti() {
  const [filter, setFilter] = useState<string>('');
  const router = useRouter();

  const { data: allCustomers, isPending, isError } = useCustomers();
  const [createCustomerModalVisible, setModalVisible] = useState(false);

  const customers = useMemo(() => {
    if (!allCustomers) return [];
    return allCustomers.filter(({ customer }) => {
      return (
        customer.first_name.toLowerCase().includes(filter.toLowerCase()) ||
        customer.last_name.toLowerCase().includes(filter.toLowerCase()) ||
        customer.fiscal_code?.toLowerCase().includes(filter.toLowerCase())
      );
    });
  }, [allCustomers, filter]);

  if (isPending) {
    return <Loader />;
  }

  if (isError) {
    return 'Errore nel caricare gli utenti, chiedere a Giulio';
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <h1>Clienti</h1>
          <div className="flex-grow">
            <Button onClick={() => setModalVisible(true)} type="primary">
              <PlusIcon />
              Crea
            </Button>
          </div>
          <Input
            placeholder="Cerca un cliente"
            allowClear
            size="large"
            className="w-72"
            onChange={(e) => {
              setFilter(e.target.value);
            }}
          />
        </div>
        <div className="container mx-auto">
          <CustomersTable customers={customers} />
        </div>
      </div>
      <Modal
        open={createCustomerModalVisible}
        footer={null}
        onCancel={() => setModalVisible(false)}
        title="Crea un nuovo cliente"
        width={1000}
      >
        <CreateCustomerForm
          onComplete={({ customer }: { customer: CustomerDTO }) => {
            setModalVisible(false);
            router.navigate({
              to: `/clienti/${customer.id}`,
            });
          }}
        />
      </Modal>
    </>
  );
}
