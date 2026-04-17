import { ArrowRightOutlined, DownOutlined } from '@ant-design/icons';
import { Link } from '@tanstack/react-router';
import {
  Button,
  DatePicker,
  Dropdown,
  Empty,
  Select,
  Table,
  type TableColumnsType,
} from 'antd';
import dayjs from 'dayjs';
import { Dot } from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  CustomerWithSubscriptionsDTO,
  SubscriptionTypeDTO,
} from '@/bindings';
import useExport from '@/hooks/use-export';
import { useStore } from '@/hooks/use-store';

function getSubscription(
  subscriptions: CustomerWithSubscriptionsDTO['subscriptions'],
  subscriptionTypeFilter: SubscriptionTypeDTO | null,
) {
  if (!subscriptions || subscriptions.length <= 0 || !subscriptionTypeFilter)
    return null;

  const matches = subscriptions
    .filter((sub) => sub.subscription_type_id === subscriptionTypeFilter.id)
    .toSorted((subA, subB) => dayjs(subB.end).diff(subA.end));

  if (matches.length >= 1) {
    return matches[0];
  }

  return null;
}

export const CustomersTable = ({
  customers,
  subscriptionTypeFilter,
}: {
  customers: CustomerWithSubscriptionsDTO[];
  subscriptionTypeFilter: SubscriptionTypeDTO | null;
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
  const [skipJulyFilter, setSkipJulyFilter] = useState<
    'only' | 'exclude' | null
  >(null);

  const { setCurrentCustomers } = useStore();

  const columns: TableColumnsType<CustomerWithSubscriptionsDTO> = useMemo(
    () => [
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
                <Dot
                  size="40px"
                  color="green"
                  style={{ marginLeft: '-20px' }}
                />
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
                  <Dot
                    size="40px"
                    color="red"
                    style={{ marginLeft: '-20px' }}
                  />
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
        title: 'Scadenza Abbonamento',
        dataIndex: 'subscriptions',
        key: 'subscriptions',
        hidden: subscriptionTypeFilter === null,
        render: (
          subscriptions: CustomerWithSubscriptionsDTO['subscriptions'],
        ) => {
          const sub = getSubscription(subscriptions, subscriptionTypeFilter);
          if (!sub) {
            return <span>Nessun abbonamento</span>;
          }

          return (
            <div
              key={sub.id}
              className={
                !sub.end || dayjs(sub.end).isBefore(dayjs())
                  ? 'text-red-700'
                  : ''
              }
            >
              <div className="flex flex-col">
                <div>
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
          <div className="flex flex-col gap-4 m-4 text-base">
            <div>
              <div>Scadenza:</div>
              <DatePicker.RangePicker
                value={subscriptionDates}
                size="large"
                disabled={subscriptionDaysFilter.length > 0}
                allowEmpty={[true, true]}
                format={['DD/MM/YYYY', 'DDMMYYYY']}
                allowClear
                onChange={(dates) => {
                  if (!dates) {
                    setSubscriptionDates(null);
                    setSelectedKeys(
                      subscriptionDaysFilter.length > 0 ||
                        skipJulyFilter !== null
                        ? ['filtered']
                        : [],
                    );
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
            <div>
              <div>Giorni:</div>
              <Select
                className="w-full"
                mode="multiple"
                size="large"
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
                      skipJulyFilter !== null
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
              <div>Salta Luglio:</div>
              <Select
                className="w-full"
                size="large"
                placeholder="Tutti"
                allowClear
                value={skipJulyFilter}
                options={[
                  { label: 'Solo con Salta Luglio', value: 'only' },
                  { label: 'Solo senza Salta Luglio', value: 'exclude' },
                ]}
                onChange={(value) => {
                  setSkipJulyFilter(value ?? null);
                  setSelectedKeys(
                    value ||
                      subscriptionDaysFilter.length > 0 ||
                      subscriptionDates
                      ? ['filtered']
                      : [],
                  );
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

          const sub = getSubscription(subscriptions, subscriptionTypeFilter);

          if (!sub) return false;

          if (skipJulyFilter === 'only' && !sub.skip_july_option) return false;
          if (skipJulyFilter === 'exclude' && sub.skip_july_option) return false;

          if (subscriptionDaysFilter.length > 0) {
            if (!sub.days) return false;

            // @ts-ignore
            const inCommon = new Set(sub.days.split('')).intersection(
              new Set(subscriptionDaysFilter),
            ) as Set<string>;

            return (
              subscriptionDaysFilter.length === 0 ||
              inCommon.size === subscriptionDaysFilter.length
            );
          }

          if (!subscriptionDates) {
            return true;
          }

          const [start, end] = subscriptionDates;

          return (
            (start === null ||
              (sub.end !== null && dayjs(sub.end).isAfter(start))) &&
            (end === null || (sub.end !== null && dayjs(sub.end).isBefore(end)))
          );
        },
      },
      {
        title: 'Scadenza Abbonamento',
        dataIndex: 'subscriptions',
        // For export (not visible on table)
        key: 'subscriptions_export',
        hidden: true,
        render: (
          subscriptions: CustomerWithSubscriptionsDTO['subscriptions'],
        ) => {
          const sub = getSubscription(subscriptions, subscriptionTypeFilter);

          if (!sub) {
            return 'Nessun abbonamento';
          }

          return `${
            sub.end ? dayjs(sub.end).format('DD/MM/YYYY') : 'Nessuna scadenza'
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
          }`;
        },
      },
      {
        title: 'Salta Luglio',
        dataIndex: 'subscriptions',
        // For export (not visible on table)
        key: 'skip_july_export',
        hidden: true,
        render: (
          subscriptions: CustomerWithSubscriptionsDTO['subscriptions'],
        ) => {
          const sub = getSubscription(subscriptions, subscriptionTypeFilter);
          if (!sub) return '';
          return sub.skip_july_option ? 'Sì' : 'No';
        },
      },
      {
        title: 'Scadenza Certificato',
        dataIndex: ['customer', 'medical_certificate_valid_until'],
        key: 'medical_certificate_valid_until',
        render: (date: string | null) => {
          return (
            <span
              className={
                !date || dayjs(date).isBefore(dayjs()) ? 'text-red-700' : ''
              }
            >
              {date ? dayjs(date).format('DD/MM/YYYY') : 'Nessun certificato'}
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
          <div className="flex flex-col gap-4 m-4 text-base">
            <div>
              <div>Mostra:</div>
              <Select
                className="w-full"
                size="large"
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
                size="large"
                allowClear
                format={['DD/MM/YYYY', 'DDMMYYYY']}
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
        title: 'Scadenza Certificato',
        dataIndex: ['customer', 'medical_certificate_valid_until'],
        // For export (not visible on table)
        key: 'medical_certificate_valid_until_export',
        hidden: true,
        render: (date: string | null) => {
          return date ? dayjs(date).format('DD/MM/YYYY') : 'Nessun certificato';
        },
      },
      {
        title: 'Pagamento',
        dataIndex: 'subscriptions',
        key: 'payment',
        hidden: subscriptionTypeFilter === null,
        render: (
          subscriptions: CustomerWithSubscriptionsDTO['subscriptions'],
        ) => {
          const sub = getSubscription(subscriptions, subscriptionTypeFilter);
          if (!sub) {
            return '/';
          }

          return (
            <div
              key={sub.id}
              className={
                sub.paid && sub.price && sub.paid < sub.price
                  ? 'text-red-700'
                  : ''
              }
            >
              {sub.paid ? `${sub.paid}€` : ''} /{' '}
              {sub.price ? `${sub.price}€` : ''}
            </div>
          );
        },
        filters: [
          { value: 'missing_payment', text: 'Pagamento incompleto' },
          { value: 'fully_paid', text: 'Pagato per intero' },
          { value: 'missing_data', text: 'Dati mancanti' },
        ],
        onFilter: (value, record) => {
          const { subscriptions } = record;
          const sub = getSubscription(subscriptions, subscriptionTypeFilter);
          if (!sub) {
            return false;
          }

          if (value === 'missing_data') {
            return sub.price === null || sub.paid === null;
          }

          if (value === 'missing_payment') {
            return (
              sub.price !== null && sub.paid !== null && sub.paid < sub.price
            );
          }

          if (value === 'fully_paid') {
            return (
              sub.price !== null && sub.paid !== null && sub.paid >= sub.price
            );
          }

          return false;
        },
      },
      {
        title: 'Pagamento',
        dataIndex: 'subscriptions',
        key: 'payment_export',
        hidden: true,
        render: (
          subscriptions: CustomerWithSubscriptionsDTO['subscriptions'],
        ) => {
          const sub = getSubscription(subscriptions, subscriptionTypeFilter);
          if (!sub) {
            return '/';
          }

          return `${sub.paid ? `${sub.paid}€` : ''} / ${sub.price ? `${sub.price}€` : ''}`;
        },
        filters: [
          { value: 'missing_payment', text: 'Pagamento incompleto' },
          { value: 'fully_paid', text: 'Pagato per intero' },
          { value: 'missing_data', text: 'Dati mancanti' },
        ],
        onFilter: (value, record) => {
          const { subscriptions } = record;
          const sub = getSubscription(subscriptions, subscriptionTypeFilter);
          if (!sub) {
            return false;
          }

          if (value === 'missing_data') {
            return sub.price === null || sub.paid === null;
          }

          if (value === 'missing_payment') {
            return (
              sub.price !== null && sub.paid !== null && sub.paid < sub.price
            );
          }

          if (value === 'fully_paid') {
            return (
              sub.price !== null && sub.paid !== null && sub.paid >= sub.price
            );
          }

          return false;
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
    ],
    [
      certificateDates,
      certificateInvalidFor,
      subscriptionDates,
      subscriptionDaysFilter,
      skipJulyFilter,
      subscriptionTypeFilter,
    ],
  );

  const [filteredCustomers, setFilteredCustomers] = useState<
    readonly CustomerWithSubscriptionsDTO[]
  >([]);

  const { onExcelPrint, onPdfPrint } = useExport({
    columns,
    dataFiltered: filteredCustomers,
    fileName: `export-clienti-${subscriptionTypeFilter?.title}`,
    pdfTheme: 'striped',
  });

  return (
    <div>
      <Table
        columns={columns}
        dataSource={customers}
        rowKey="id"
        showHeader
        pagination={false}
        className="[&_.ant-table-body]:min-h-[700px]"
        virtual
        tableLayout="auto"
        bordered
        rowClassName={(_, index) => (index % 2 === 0 ? 'bg-gray-50' : '')}
        rowHoverable={false}
        scroll={{ scrollToFirstRowOnChange: true, y: 700 }}
        locale={{ emptyText: <Empty description="Nessun cliente" /> }}
        summary={(currentData) => {
          if (
            filteredCustomers.map(({ customer }) => customer.id).join(',') !==
            currentData.map(({ customer }) => customer.id).join(',')
          ) {
            setFilteredCustomers([...currentData]);
            setCurrentCustomers([...currentData]);
          }
          return null;
        }}
      />
      <Dropdown
        menu={{
          items: [
            { label: 'Excel', key: 'xlsx' },
            { label: 'PDF', key: 'pdf' },
          ],
          onClick: ({ key }) => {
            if (key === 'xlsx') {
              onExcelPrint();
            } else if (key === 'pdf') {
              onPdfPrint();
            }
          },
        }}
        className="mt-4"
      >
        <Button size="large">
          Esporta
          <DownOutlined />
        </Button>
      </Dropdown>
    </div>
  );
};
