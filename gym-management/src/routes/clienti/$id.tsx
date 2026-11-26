import { ArrowLeftOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Button } from 'antd';
import { Loader } from 'lucide-react';
import { CustomerData } from '@/components/customer-data';
import { CustomerNotes } from '@/components/customer-notes';
import { CustomerSubscriptions } from '@/components/customer-subscriptions';
import { useStore } from '@/hooks/use-store';
import { notesCollection } from '@/queries/collections';
import { preloadCustomers, useCustomer } from '@/queries/customers';

export const Route = createFileRoute('/clienti/$id')({
  component: RouteComponent,
  loader: async ({ params }) => {
    const customerId = params.id;

    await Promise.all([
      preloadCustomers(),
      notesCollection(Number(customerId)).preload(),
    ]);
  },
});

function RouteComponent() {
  const customerId = Route.useParams().id;

  const { data, isPending, isError } = useCustomer(Number(customerId));

  const currentCustomerIds = useStore((state) => state.currentCustomerIds);

  const [previousCustomerId, nextCustomerId] = (() => {
    const currentIndex = currentCustomerIds.indexOf(Number(customerId));
    if (currentIndex === -1) return [undefined, undefined];

    const count = currentCustomerIds.length;
    const previousCustomerId =
      currentCustomerIds[(currentIndex - 1 + count) % count];
    const nextCustomerId = currentCustomerIds[(currentIndex + 1) % count];

    return [
      previousCustomerId === Number(customerId)
        ? undefined
        : previousCustomerId,
      nextCustomerId === Number(customerId) ? undefined : nextCustomerId,
    ];
  })();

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
        <div className="grow flex flex-col gap-8">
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
