import { ArrowRightOutlined, DownOutlined } from '@ant-design/icons';
import { Link } from '@tanstack/react-router';
import {
  Button,
  DatePicker,
  Dropdown,
  Select,
  Table,
  type TableColumnsType,
} from 'antd';
import dayjs from 'dayjs';
import { Dot } from 'lucide-react';
import { useState } from 'react';
import type { CustomerWithSubscriptionsDTO } from '@/bindings';
import useExport from '@/hooks/use-export';

export const CustomersTable = ({
  customers,
  subscription_type_id_filter,
}: {
  customers: CustomerWithSubscriptionsDTO[];
  subscription_type_id_filter: number | null;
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
  const [subscriptionDaysFilter, setSubscriptionDaysFilter] = useState<
    ('1' | '2' | '3' | '4' | '5' | '6')[]
  >([]);
  const [subscriptionStatusFilter, setSubscriptionStatusFilter] = useState<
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
            <div className="flex items-center ">
              <Dot size="40px" color="green" style={{ marginLeft: '-20px' }} />
              <span>Attivo</span>
            </div>
          );
        }

        return (
          <div className="flex items-center">
            {isActive ? (
              <>
                <Dot
                  size="40px"
                  color="green"
                  style={{ marginLeft: '-20px' }}
                />
                <span>Attivo</span>
              </>
            ) : (
              <>
                <Dot size="40px" color="red" style={{ marginLeft: '-20px' }} />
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
      title: 'Stato',
      // For export (not visible on table)
      key: 'status_export',
      hidden: true,
      render: (_: unknown, record: CustomerWithSubscriptionsDTO) => {
        const { subscriptions } = record;

        const isActive =
          subscriptions.length > 0 &&
          subscriptions.some(
            (sub) => sub.end && dayjs(sub.end).isAfter(dayjs()),
          );

        if (isActive) {
          return 'Attivo';
        }

        return 'Inattivo';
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
            {subscriptions.map((sub, i) => (
              <div
                key={sub.id}
                className={`${
                  !sub.end || dayjs(sub.end).isBefore(dayjs())
                    ? 'text-red-700'
                    : ''
                } ${i !== subscriptions.length - 1 ? 'mb-2' : ''}`}
              >
                <div className="flex flex-col">
                  <div>
                    {sub.title}:{' '}
                    {sub.end
                      ? dayjs(sub.end).format('DD/MM/YYYY')
                      : 'Nessuna scadenza'}
                  </div>
                  {sub.days && (
                    <div className="text-gray-400">
                      {sub.days
                        .split('')
                        .map(
                          (day) =>
                            ({
                              '1': 'Lu',
                              '2': 'Ma',
                              '3': 'Me',
                              '4': 'Gi',
                              '5': 'Ve',
                              '6': 'Sa',
                            })[day],
                        )
                        .join('-')}
                    </div>
                  )}
                </div>
              </div>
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
            <div>Giorni:</div>
            <Select
              className="w-full"
              mode="multiple"
              placeholder="Filtra per giorni"
              options={[
                { label: 'Lunedì', value: '1' },
                { label: 'Martedì', value: '2' },
                { label: 'Mercoledì', value: '3' },
                { label: 'Giovedì', value: '4' },
                { label: 'Venerdì', value: '5' },
                { label: 'Sabato', value: '6' },
              ]}
              showSearch={false}
              onChange={(value) => {
                setSubscriptionDaysFilter(value);
                setSelectedKeys(
                  value.length > 0 ||
                    subscriptionDates ||
                    subscriptionStatusFilter
                    ? ['filtered']
                    : [],
                );
                confirm({
                  closeDropdown: false,
                });
              }}
            />
          </div>
          <div>
            <div>Situazione:</div>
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
              showSearch={false}
              onChange={(value) => {
                setSubscriptionStatusFilter(value);
                setSelectedKeys(
                  value !== null ||
                    subscriptionDates ||
                    subscriptionDaysFilter.length > 0
                    ? ['filtered']
                    : [],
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
              disabled={
                subscriptionStatusFilter !== null ||
                subscriptionDaysFilter.length > 0
              }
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
        const { subscriptions: subscriptionsUnfiltered } = record;

        const subscriptions = subscription_type_id_filter
          ? subscriptionsUnfiltered.filter(
              (sub) => sub.subscription_type_id === subscription_type_id_filter,
            )
          : subscriptionsUnfiltered;

        const subscriptionDaysConditions =
          subscriptionDaysFilter.length === 0 ||
          (subscriptions &&
            subscriptions.length > 0 &&
            subscriptions.some(
              (sub) =>
                (subscription_type_id_filter === null ||
                  sub.subscription_type_id === subscription_type_id_filter) &&
                sub.days &&
                // @ts-ignore
                new Set(sub.days.split('')).intersection(
                  new Set(subscriptionDaysFilter),
                ).size === subscriptionDaysFilter.length,
            ));

        if (subscriptionStatusFilter === 'no_subscription') {
          return (
            (!subscriptions ||
              subscriptions.length === 0 ||
              subscriptions.every((sub) => sub.end === null)) &&
            subscriptionDaysConditions
          );
        }

        if (subscriptionStatusFilter === 'valid') {
          return (
            subscriptions &&
            subscriptions.length > 0 &&
            subscriptions.some((sub) => dayjs(sub.end).isAfter(dayjs())) &&
            subscriptionDaysConditions
          );
        }

        if (subscriptionStatusFilter === 'expired') {
          return (
            subscriptions &&
            subscriptions.length > 0 &&
            subscriptions.some(
              (sub) => sub.end !== null && dayjs(sub.end).isBefore(dayjs()),
            ) &&
            subscriptionDaysConditions
          );
        }

        if (subscriptionDaysFilter.length > 0) {
          return subscriptionDaysConditions;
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
      title: 'Abbonamento',
      dataIndex: 'subscriptions',
      // For export (not visible on table)
      key: 'subscriptions_export',
      hidden: true,
      render: (
        subscriptions: CustomerWithSubscriptionsDTO['subscriptions'],
      ) => {
        if (!subscriptions || subscriptions.length === 0) {
          return 'Nessun abbonamento';
        }

        return subscriptions
          .map(
            (sub) =>
              `${sub.title}: ${
                sub.end
                  ? dayjs(sub.end).format('DD/MM/YYYY')
                  : 'Nessuna scadenza'
              } ${
                sub.days
                  ? sub.days
                      .split('')
                      .map(
                        (day) =>
                          ({
                            '1': 'Lu',
                            '2': 'Ma',
                            '3': 'Me',
                            '4': 'Gi',
                            '5': 'Ve',
                            '6': 'Sa',
                          })[day],
                      )
                      .join('-')
                  : ''
              }`,
          )
          .join('\n');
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
            {date
              ? `Scadenza: ${dayjs(date).format('DD/MM/YYYY')}`
              : 'Nessun certificato'}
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
              showSearch={false}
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
      title: 'Certificato medico',
      dataIndex: ['customer', 'medical_certificate_valid_until'],
      // For export (not visible on table)
      key: 'medical_certificate_valid_until_export',
      hidden: true,
      render: (date: string | null) => {
        return date
          ? `Scadenza: ${dayjs(date).format('DD/MM/YYYY')}`
          : 'Nessun certificato';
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

  const [filteredCustomers, setFilteredCustomers] = useState<
    readonly CustomerWithSubscriptionsDTO[]
  >([]);

  const { onExcelPrint, onPdfPrint } = useExport({
    columns,
    data: customers,
    dataFiltered: filteredCustomers,
    fileName: 'export-clienti',
    pdfTheme: 'striped',
  });

  return (
    <>
      <Table
        columns={columns}
        dataSource={customers}
        rowKey="id"
        showHeader
        pagination={{ defaultPageSize: 10 }}
        summary={(currentData) => {
          if (
            filteredCustomers.map(({ customer }) => customer.id).join(',') !==
            currentData.map(({ customer }) => customer.id).join(',')
          ) {
            setFilteredCustomers([...currentData]);
          }
          return null;
        }}
      />
      <Dropdown
        menu={{
          items: [
            { label: 'Excel', key: 'xlsx' },
            { label: 'PDF', key: 'pdf' },
            { label: 'Excel (Tutti)', key: 'xlsx_all' },
            { label: 'PDF (Tutti)', key: 'pdf_all' },
          ],
          onClick: ({ key }) => {
            if (key === 'xlsx') {
              onExcelPrint(true);
            } else if (key === 'pdf') {
              onPdfPrint(true);
            } else if (key === 'xlsx_all') {
              onExcelPrint(false);
            } else if (key === 'pdf_all') {
              onPdfPrint(false);
            }
          },
        }}
      >
        <Button>
          Esporta
          <DownOutlined />
        </Button>
      </Dropdown>
    </>
  );
};
