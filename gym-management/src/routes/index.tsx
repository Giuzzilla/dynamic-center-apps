import { ArrowRightOutlined } from '@ant-design/icons';
import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { Button, Input, Modal } from 'antd';
import { PlusIcon } from 'lucide-react';
import { useState } from 'react';
import logo from '@/assets/logo.jpg';
import type { CustomerDTO } from '@/bindings';
import { CreateCustomerForm } from '@/components/create-customer-form';

export const Route = createFileRoute('/')({
  component: Index,
});

function Index() {
  const router = useRouter();
  const [createCustomerModalVisible, setCreateCustomerModalVisible] =
    useState(false);

  const [searchText, setSearchText] = useState<string | null>(null);

  return (
    <>
      <div className="flex flex-col mx-auto w-96 gap-8">
        <img src={logo} width={'500px'} alt="Dynamic Center Logo" />

        <hr />
        <h2>Crea un nuovo cliente</h2>
        <div className="mx-auto">
          <Button
            onClick={() => setCreateCustomerModalVisible(true)}
            type="primary"
            size="large"
          >
            <PlusIcon />
            Crea nuovo cliente
          </Button>
        </div>
        <hr />
        <h2>Ricerca per cliente</h2>
        <div className="flex gap-4 items-center mx-auto">
          <Input
            placeholder="Digita nome/cognome del cliente "
            allowClear
            size="large"
            className="w-72"
            onChange={(e) => setSearchText(e.target.value)}
            onPressEnter={() =>
              router.navigate({
                to: '/clienti',
                search: { searchText },
              })
            }
          />
          <Button
            onClick={() =>
              router.navigate({
                to: '/clienti',
                search: { searchText },
              })
            }
            size="large"
          >
            Cerca
          </Button>
        </div>
        <Link to="/clienti">
          <Button type="link" size="large">
            Vai alla lista clienti <ArrowRightOutlined />
          </Button>
        </Link>
      </div>
      <Modal
        open={createCustomerModalVisible}
        footer={null}
        onCancel={() => setCreateCustomerModalVisible(false)}
        title="Crea un nuovo cliente"
        width={1000}
      >
        <CreateCustomerForm
          onComplete={({ customer }: { customer: CustomerDTO }) => {
            setCreateCustomerModalVisible(false);
            router.navigate({
              to: `/clienti/${customer.id}`,
            });
          }}
        />
      </Modal>
    </>
  );
}
