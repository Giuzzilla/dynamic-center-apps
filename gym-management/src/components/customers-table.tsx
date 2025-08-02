import { ArrowRightOutlined } from '@ant-design/icons';
import { Link } from '@tanstack/react-router';
import {
  Button,
  DatePicker,
  Select,
  Switch,
  Table,
  type TableColumnsType,
} from 'antd';
import dayjs from 'dayjs';
import { ArrowRightCircle, Dot } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CustomerWithSubscriptionsDTO } from '@/bindings';

export const CustomersTable = ({
  customers,
}: {
  customers: CustomerWithSubscriptionsDTO[];
}) => {
  const [certificateDates, setCertificateDates] = useState<
    [dayjs.Dayjs | null, dayjs.Dayjs | null] | null
  >(null);
  const [certificateInvalidFor, setCertificateInvalidFor] = useState<
    'expired' | 'no_certificate' | null
  >(null);

  const [subscriptionDates, setSubscriptionDates] = useState<
    [dayjs.Dayjs | null, dayjs.Dayjs | null] | null
  >(null);
  const [subscriptionTypeFilter, setSubscriptionTypeFilter] = useState<
    'expired' | 'valid' | 'no_subscription' | null
  >(null);

  const columns: TableColumnsType<CustomerWithSubscriptionsDTO> = [
    {
      title: 'Nome',
      dataIndex: ['customer', 'first_name'],
      key: 'first_name',
      sorter: (a, b) => {
        const first = a.customer.first_name.toLowerCase();
        const second = b.customer.first_name.toLowerCase();
        if (first < second) return -1;
        if (first > second) return 1;
        return 0;
      },
    },
    {
      title: 'Cognome',
      dataIndex: ['customer', 'last_name'],
      key: 'last_name',
      sorter: (a, b) => {
        const first = a.customer.last_name.toLowerCase();
        const second = b.customer.last_name.toLowerCase();
        if (first < second) return -1;
        if (first > second) return 1;
        return 0;
      },
    },
    {
      title: 'Stato',
      key: 'status',
      render: (_: unknown, record: CustomerWithSubscriptionsDTO) => {
        const { subscriptions } = record;

        const isActive =
          subscriptions.length > 0 &&
          subscriptions.some(
            (sub) => sub.end && dayjs(sub.end).isAfter(dayjs()),
          );

        if (isActive) {
          return (
            <div className="flex items-center">
              <Dot size="40px" color="green" />
              <span>Attivo</span>
            </div>
          );
        }

        return (
          <div className="flex items-center">
            {isActive ? (
              <>
                <Dot size="40px" color="green" />
                <span>Attivo</span>
              </>
            ) : (
              <>
                <Dot size="40px" color="red" />
                <span>Inattivo</span>
              </>
            )}
          </div>
        );
      },
      filters: [
        { value: 'active', text: 'Attivo' },
        { value: 'inactive', text: 'Inattivo' },
      ],
      onFilter: (value, record) => {
        const { subscriptions } = record;
        const isActive =
          subscriptions.length > 0 &&
          subscriptions.some(
            (sub) => sub.end && dayjs(sub.end).isAfter(dayjs()),
          );

        return isActive ? value === 'active' : value === 'inactive';
      },
    },
    {
      title: 'Abbonamento',
      dataIndex: 'subscriptions',
      key: 'subscriptions',
      render: (
        subscriptions: CustomerWithSubscriptionsDTO['subscriptions'],
      ) => {
        if (!subscriptions || subscriptions.length === 0) {
          return <span>Nessun abbonamento</span>;
        }

        return (
          <>
            {subscriptions.map((sub) => (
              <span
                key={sub.id}
                className={
                  !sub.end || dayjs(sub.end).isBefore(dayjs())
                    ? 'text-red-700'
                    : ''
                }
              >
                {sub.title}: {sub.end ? sub.end : 'Nessuna scadenza'}
              </span>
            ))}
          </>
        );
      },
      sortDirections: ['ascend'],
      sorter: (a, b) => {
        const first = a.subscriptions
          .filter((sub) => sub.end !== null)
          .map((sub) => dayjs().diff(dayjs(sub.end)));
        const second = b.subscriptions
          .filter((sub) => sub.end !== null)
          .map((sub) => dayjs().diff(dayjs(sub.end)));

        if (!first || first.length === 0) return 1;
        if (!second || second.length === 0) return -1;

        return Math.max(...second) - Math.max(...first);
      },
      filterDropdown: ({ setSelectedKeys, confirm }) => (
        <div className="flex flex-col gap-4 m-4">
          <div>
            <div>Mostra:</div>
            <Select
              className="w-full"
              options={[
                { label: 'Tutti', value: null },
                { label: 'Abbonamenti attivi', value: 'valid' },
                { label: 'Abbonamenti scaduti', value: 'expired' },
                {
                  label: 'Senza abbonamento / scadenza',
                  value: 'no_subscription',
                },
              ]}
              defaultValue={null}
              onChange={(value) => {
                setSubscriptionTypeFilter(value);
                setSelectedKeys(
                  value !== null || subscriptionDates ? ['filtered'] : [],
                );
                confirm({
                  closeDropdown: false,
                });
              }}
            />
          </div>
          <div>
            <div>Scadenza:</div>
            <DatePicker.RangePicker
              value={subscriptionDates}
              disabled={subscriptionTypeFilter !== null}
              allowEmpty={[true, true]}
              allowClear
              onChange={(dates) => {
                if (!dates) {
                  setSubscriptionDates(null);
                  setSelectedKeys([]);
                  confirm({
                    closeDropdown: false,
                  });
                  return;
                }
                const [start, end] = dates;

                setSubscriptionDates([start, end]);
                setSelectedKeys(['filtered']);
                confirm({
                  closeDropdown: false,
                });
              }}
            />
          </div>
        </div>
      ),
      onFilter: (_, record) => {
        const { subscriptions } = record;

        if (subscriptionTypeFilter === 'no_subscription') {
          return (
            !subscriptions ||
            subscriptions.length === 0 ||
            subscriptions.every((sub) => sub.end === null)
          );
        }

        if (subscriptionTypeFilter === 'valid') {
          return (
            subscriptions &&
            subscriptions.length > 0 &&
            subscriptions.some((sub) => dayjs(sub.end).isAfter(dayjs()))
          );
        }

        if (subscriptionTypeFilter === 'expired') {
          return (
            subscriptions &&
            subscriptions.length > 0 &&
            subscriptions.some(
              (sub) => sub.end !== null && dayjs(sub.end).isBefore(dayjs()),
            )
          );
        }

        if (!subscriptionDates) {
          return true;
        }

        if (!subscriptions || subscriptions.length === 0) {
          return false;
        }

        const [start, end] = subscriptionDates;

        return subscriptions.some(
          (sub) =>
            (start === null || (sub.end && dayjs(sub.end).isAfter(start))) &&
            (end === null || (sub.end && dayjs(sub.end).isBefore(end))),
        );
      },
    },
    {
      title: 'Certificato medico',
      dataIndex: ['customer', 'medical_certificate_valid_until'],
      key: 'medical_certificate_valid_until',
      render: (date: string | null) => {
        return (
          <span
            className={
              !date || dayjs(date).isBefore(dayjs()) ? 'text-red-700' : ''
            }
          >
            {date ? `Scadenza: ${date}` : 'Nessun certificato'}
          </span>
        );
      },
      sortDirections: ['ascend'],
      sorter: (a, b) => {
        const first = a.customer.medical_certificate_valid_until;
        const second = b.customer.medical_certificate_valid_until;

        if (!first) return 1;
        if (!second) return -1;

        return dayjs(first).diff(dayjs(second));
      },
      filterDropdown: ({ setSelectedKeys, confirm }) => (
        <div className="flex flex-col gap-4 m-4">
          <div>
            <div>Mostra:</div>
            <Select
              className="w-full"
              options={[
                { label: 'Tutti', value: null },
                { label: 'Scaduti', value: 'expired' },
                { label: 'Senza certificato', value: 'no_certificate' },
              ]}
              defaultValue={null}
              onChange={(value) => {
                setCertificateInvalidFor(value);
                setSelectedKeys(
                  value !== null || certificateDates ? ['filtered'] : [],
                );
                confirm({
                  closeDropdown: false,
                });
              }}
            />
          </div>
          <div>
            <div>Scadenza:</div>
            <DatePicker.RangePicker
              value={certificateDates}
              disabled={certificateInvalidFor !== null}
              allowEmpty={[true, true]}
              allowClear
              onChange={(dates) => {
                if (!dates) {
                  setCertificateDates(null);
                  setSelectedKeys([]);
                  confirm({
                    closeDropdown: false,
                  });
                  return;
                }
                const [start, end] = dates;

                setCertificateDates([start, end]);
                setSelectedKeys(['filtered']);
                confirm({
                  closeDropdown: false,
                });
              }}
            />
          </div>
        </div>
      ),
      onFilter: (_, record) => {
        const { customer } = record;

        if (certificateInvalidFor === 'no_certificate') {
          return !customer.medical_certificate_valid_until;
        }

        if (certificateInvalidFor === 'expired') {
          return (
            customer.medical_certificate_valid_until !== null &&
            dayjs(customer.medical_certificate_valid_until).isBefore(dayjs())
          );
        }

        if (!certificateDates) {
          return true;
        }

        if (!customer.medical_certificate_valid_until) {
          return false;
        }

        const [start, end] = certificateDates;

        return (
          (start === null ||
            dayjs(customer.medical_certificate_valid_until).isAfter(start)) &&
          (end === null ||
            dayjs(customer.medical_certificate_valid_until).isBefore(end))
        );
      },
    },
    {
      title: 'Azioni',
      key: 'action',
      render: (_: unknown, record: CustomerWithSubscriptionsDTO) => {
        const { customer } = record;
        return (
          <Link to={'/clienti/$id'} params={{ id: customer.id.toString() }}>
            <Button>
              <ArrowRightOutlined />
            </Button>
          </Link>
        );
      },
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={customers}
      rowKey="id"
      showHeader
      pagination={{ defaultPageSize: 10 }}
    />
  );
};
