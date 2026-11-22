import { createFileRoute } from '@tanstack/react-router';
import { Card, Segmented } from 'antd';
import dayjs from 'dayjs';
import { Loader } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import type { SubscriptionDTO } from '@/bindings';
import { BarList, type BarListItem } from '@/components/bar-list';
import { PieChart, type PieChartItem } from '@/components/pie-chart';
import {
  ProvenanceMap,
  type ProvenancePoint,
} from '@/components/provenance-map';
import { useStore } from '@/hooks/use-store';
import { preloadCustomers, useCustomers } from '@/queries/customers';
import {
  subscriptionTypesQueryOptions,
  useSubscriptionTypes,
} from '@/queries/subscription_types';
import { queryClient } from '@/query-client';
import { isActiveSubscription } from '@/utils/expiry';
import { genderFromFiscalCode } from '@/utils/gender';
import { getProvenance } from '@/utils/provenance';

export const Route = createFileRoute('/analytics')({
  component: Analytics,
  loader: async () => {
    await queryClient.ensureQueryData(subscriptionTypesQueryOptions);
    await preloadCustomers();
  },
});

const AGE_BANDS: { label: string; min: number; max: number }[] = [
  { label: 'Meno di 18', min: 0, max: 17 },
  { label: '18–24', min: 18, max: 24 },
  { label: '25–34', min: 25, max: 34 },
  { label: '35–44', min: 35, max: 44 },
  { label: '45–54', min: 45, max: 54 },
  { label: '55–64', min: 55, max: 64 },
  { label: '65 e oltre', min: 65, max: Number.POSITIVE_INFINITY },
];

const currency = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  useGrouping: 'always',
});

const oneDecimal = new Intl.NumberFormat('it-IT', {
  maximumFractionDigits: 1,
});

function paidMonths({ start, end, skip_july_option }: SubscriptionDTO) {
  if (!start || !end) return null;

  const months = Math.round(dayjs(end).diff(dayjs(start), 'month', true));
  const coversJuly = Array.from({ length: months }, (_, index) =>
    dayjs(start).add(index, 'month').month(),
  ).includes(6);

  return Math.max(1, skip_july_option && coversJuly ? months - 1 : months);
}

function monthlyPrice(subscription: SubscriptionDTO) {
  const months = paidMonths(subscription);
  if (months === null || subscription.price === null) return null;

  return subscription.price / months;
}

const average = (values: number[]) =>
  values.length > 0
    ? values.reduce((sum, value) => sum + value, 0) / values.length
    : null;

function StatTile({
  label,
  value,
  note,
  hero = false,
}: {
  label: string;
  value: ReactNode;
  note?: string;
  hero?: boolean;
}) {
  return (
    <Card className="flex-1">
      <div className="text-base text-gray-500">{label}</div>
      <div
        className={`font-semibold tabular-nums ${hero ? 'text-6xl' : 'text-4xl'}`}
      >
        {value}
      </div>
      {note && <div className="text-sm text-gray-500">{note}</div>}
    </Card>
  );
}

function Analytics() {
  const { showHidden } = useStore();

  const { data: allCustomers, isPending, isError } = useCustomers();
  const {
    data: subTypes,
    isPending: isPendingSubTypes,
    isError: isErrorSubTypes,
  } = useSubscriptionTypes();

  const [subscriptionType, setSubscriptionType] = useState<number | null>(null);
  const [historical, setHistorical] = useState(false);

  if (isPending || isPendingSubTypes) {
    return <Loader />;
  }

  if (isError || isErrorSubTypes) {
    return 'Errore nel caricare i dati, chiedere a Giulio';
  }

  const selectedType =
    subTypes.find((type) => type.id === subscriptionType) ?? null;

  const customers = (allCustomers ?? []).filter(
    ({ customer }) => showHidden || !customer.hidden,
  );

  const enrolled = customers
    .map(({ customer, subscriptions }) => ({
      customer,
      subscriptions: subscriptions.filter(
        (subscription) =>
          (historical || isActiveSubscription(subscription)) &&
          (subscriptionType === null ||
            subscription.subscription_type_id === subscriptionType),
      ),
    }))
    .filter(
      ({ subscriptions }) =>
        subscriptions.length > 0 || (historical && subscriptionType === null),
    );

  const enrolledSubscriptions = enrolled.flatMap(
    ({ subscriptions }) => subscriptions,
  );
  const owed = enrolledSubscriptions.reduce(
    (sum, { price, paid }) =>
      price !== null && paid !== null ? sum + Math.max(0, price - paid) : sum,
    0,
  );
  const monthlyPrices = enrolledSubscriptions.flatMap((subscription) => {
    const price = monthlyPrice(subscription);
    return price === null ? [] : [price];
  });
  const averageMonthlyPrice = average(monthlyPrices);

  const ages = enrolled.flatMap(({ customer }) =>
    customer.birth_date
      ? [dayjs().diff(dayjs(customer.birth_date), 'year')]
      : [],
  );
  const averageAge = average(ages);

  const ageBands: BarListItem[] = AGE_BANDS.map(({ label, min, max }) => ({
    label,
    value: ages.filter((age) => age >= min && age <= max).length,
  }));
  if (ages.length < enrolled.length) {
    ageBands.push({
      label: 'Non indicata',
      value: enrolled.length - ages.length,
    });
  }

  const genders = enrolled.map(({ customer }) =>
    genderFromFiscalCode(customer.fiscal_code),
  );
  const genderSlices: PieChartItem[] = [
    {
      label: 'Donne',
      value: genders.filter((gender) => gender === 'F').length,
      color: '#ed1d2d',
    },
    {
      label: 'Uomini',
      value: genders.filter((gender) => gender === 'M').length,
      color: 'var(--color-green-600)',
    },
    {
      label: 'Non indicato',
      value: genders.filter((gender) => gender === null).length,
      color: '#d1d5db',
    },
  ];

  const provenances = new Map<string, ProvenancePoint>();
  for (const { customer } of enrolled) {
    const provenance = getProvenance(customer.postal_code, customer.city);
    if (!provenance?.position) continue;

    const point = provenances.get(provenance.label);
    provenances.set(provenance.label, {
      label: provenance.label,
      position: provenance.position,
      value: (point?.value ?? 0) + 1,
    });
  }
  const provenancePoints = [...provenances.values()];

  return (
    <div className="flex flex-col gap-6">
      <h1>Analytics</h1>

      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-6">
          <Segmented
            size="large"
            options={[
              { label: 'Attuali', value: false },
              { label: 'Storico', value: true },
            ]}
            value={historical}
            onChange={setHistorical}
          />
          <Segmented
            size="large"
            options={[
              { label: 'Tutti i corsi', value: null },
              ...subTypes.map((type) => ({
                label: type.title,
                value: type.id,
              })),
            ]}
            value={subscriptionType}
            onChange={setSubscriptionType}
          />
        </div>

        <div className="flex gap-4">
          <StatTile
            hero
            label={
              selectedType
                ? `${historical ? 'Iscritti di sempre' : 'Iscritti'} a ${selectedType.title}`
                : historical
                  ? 'Persone iscritte di sempre'
                  : 'Persone attive in palestra'
            }
            value={enrolled.length}
          />
          <StatTile
            label="Età media"
            value={
              averageAge === null
                ? '–'
                : `${oneDecimal.format(averageAge)} anni`
            }
            note={
              ages.length < enrolled.length
                ? `Calcolata su ${ages.length} di ${enrolled.length} iscritti`
                : undefined
            }
          />
          <StatTile
            label="Prezzo medio al mese"
            value={
              averageMonthlyPrice === null
                ? '–'
                : currency.format(averageMonthlyPrice)
            }
            note="Prezzo ÷ mesi di durata"
          />
          <StatTile
            label="Da riscuotere"
            value={currency.format(owed)}
            note="Prezzo − pagato"
          />
        </div>

        <div className="flex gap-4">
          <div className="flex flex-1 flex-col gap-4">
            <Card title="Per fascia d'età">
              <BarList items={ageBands} unit="iscritti" />
            </Card>
            <Card title="Per sesso">
              <PieChart items={genderSlices} unit="iscritti" />
            </Card>
          </div>
          <Card
            className="flex flex-1 flex-col"
            title="Provenienza"
            classNames={{ body: 'flex flex-1 flex-col' }}
          >
            <ProvenanceMap points={provenancePoints} />
          </Card>
        </div>
      </div>
    </div>
  );
}
