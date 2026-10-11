import { Empty, Tooltip } from 'antd';

export type BarListItem = { label: string; value: number };

const percent = new Intl.NumberFormat('it-IT', {
  style: 'percent',
  maximumFractionDigits: 1,
});

export function BarList({
  items,
  unit,
}: {
  items: BarListItem[];
  unit: string;
}) {
  const total = items.reduce((sum, { value }) => sum + value, 0);
  const max = Math.max(...items.map(({ value }) => value), 1);

  if (total === 0) {
    return <Empty description="Nessun dato" />;
  }

  return (
    <div className="flex flex-col gap-2">
      {items.map(({ label, value }) => (
        <Tooltip
          key={label}
          placement="right"
          title={`${label}: ${value} ${unit} (${percent.format(value / total)})`}
        >
          <div className="grid grid-cols-[minmax(9rem,2fr)_3fr_3rem] items-center gap-3 py-1">
            <span className="truncate text-base text-gray-600">{label}</span>
            <div className="border-l border-gray-300">
              <div
                className="h-4 rounded-r bg-green-600"
                style={{ width: `${(value / max) * 100}%` }}
              />
            </div>
            <span className="text-right text-base tabular-nums">{value}</span>
          </div>
        </Tooltip>
      ))}
    </div>
  );
}
