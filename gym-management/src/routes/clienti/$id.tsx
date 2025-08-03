import { ArrowLeftOutlined } from '@ant-design/icons';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Button } from 'antd';
import { Loader } from 'lucide-react';
import { CustomerData } from '@/components/customer-data';
import { CustomerNotes } from '@/components/customer-notes';
import { CustomerSubscriptions } from '@/components/customer-subscriptions';
import { queryClient } from '@/main';
import {
  customersQueryOptions,
  notesQueryOptions,
  useCustomer,
} from '@/queries/customers';

export const Route = createFileRoute('/clienti/$id')({
  component: RouteComponent,
  loader: ({ params }) => {
    const customerId = params.id;

    queryClient.ensureQueryData(customersQueryOptions);
    queryClient.ensureQueryData(notesQueryOptions(Number(customerId)));
  },
});

function RouteComponent() {
  const customerId = Route.useParams().id;

  const { data, isPending, isError } = useCustomer(Number(customerId));

  if (isPending) {
    return <Loader />;
  }

  if (isError || !data) {
    return <div>Errore nel caricamento del cliente</div>;
  }

  const { customer, subscriptions } = data;

  return (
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
  );
}
