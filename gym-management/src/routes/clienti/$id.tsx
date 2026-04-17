import { ArrowLeftOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Button } from 'antd';
import { Loader } from 'lucide-react';
import { useMemo } from 'react';
import { CustomerData } from '@/components/customer-data';
import { CustomerNotes } from '@/components/customer-notes';
import { CustomerSubscriptions } from '@/components/customer-subscriptions';
import { useStore } from '@/hooks/use-store';
import {
  customersQueryOptions,
  notesQueryOptions,
  useCustomer,
} from '@/queries/customers';
import { queryClient } from '@/query-client';

export const Route = createFileRoute('/clienti/$id')({
  component: RouteComponent,
  loader: async ({ params }) => {
    const customerId = params.id;

    await queryClient.ensureQueryData(customersQueryOptions);
    await queryClient.ensureQueryData(notesQueryOptions(Number(customerId)));
  },
});

function RouteComponent() {
  const customerId = Route.useParams().id;

  const { data, isPending, isError } = useCustomer(Number(customerId));

  const { currentCustomers } = useStore();

  const [previousCustomerId, nextCustomerId] = useMemo(() => {
    const currentIndex = currentCustomers.findIndex(
      ({ customer }) => customer.id === Number(customerId),
    );
    if (currentIndex === -1) return [undefined, undefined];

    const previousCustomerId =
      currentCustomers[
        currentIndex - 1 < 0 ? currentCustomers.length - 1 : currentIndex - 1
      ]?.customer.id;
    const nextCustomerId =
      currentCustomers[
        currentIndex + 1 >= currentCustomers.length ? 0 : currentIndex + 1
      ]?.customer.id;

    return [
      previousCustomerId === Number(customerId)
        ? undefined
        : previousCustomerId,
      nextCustomerId === Number(customerId) ? undefined : nextCustomerId,
    ];
  }, [currentCustomers, customerId]);

  if (isPending) {
    return <Loader />;
  }

  if (isError || !data) {
    return <div>Errore nel caricamento del cliente</div>;
  }

  const { customer, subscriptions } = data;

  return (
    <>
      <div className="flex gap-8">
        <div className="flex-1 flex flex-col gap-4">
          <Link to="/clienti">
            <Button size="small" type="link">
              <ArrowLeftOutlined />
              Indietro
            </Button>
          </Link>
          <CustomerData customer={customer} />
        </div>
        <div className="flex-grow flex flex-col gap-8">
          <CustomerSubscriptions
            customer={customer}
            subscriptions={subscriptions}
          />
          <CustomerNotes customer={customer} />
        </div>
      </div>
      <div className="fixed top-8 right-8 flex gap-4 ">
        {previousCustomerId ? (
          <Link
            to={'/clienti/$id'}
            params={{
              id: previousCustomerId.toString(),
            }}
          >
            <Button>
              <ArrowLeftOutlined />
            </Button>
          </Link>
        ) : null}
        {nextCustomerId ? (
          <Link
            to={'/clienti/$id'}
            params={{
              id: nextCustomerId.toString(),
            }}
          >
            <Button>
              <ArrowRightOutlined />
            </Button>
          </Link>
        ) : null}
      </div>
    </>
  );
}
