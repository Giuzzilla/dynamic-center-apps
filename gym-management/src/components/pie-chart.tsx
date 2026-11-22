import { Empty, Tooltip } from 'antd';

export type PieChartItem = { label: string; value: number; color: string };

const percent = new Intl.NumberFormat('it-IT', {
  style: 'percent',
  maximumFractionDigits: 1,
});

const CENTER = 50;
const RADIUS = 48;

const pointAt = (fraction: number) => {
  const angle = fraction * 2 * Math.PI;
  return `${CENTER + RADIUS * Math.sin(angle)} ${CENTER - RADIUS * Math.cos(angle)}`;
};

const slicePath = (start: number, end: number) =>
  `M ${CENTER} ${CENTER} L ${pointAt(start)} A ${RADIUS} ${RADIUS} 0 ${
    end - start > 0.5 ? 1 : 0
  } 1 ${pointAt(end)} Z`;

export function PieChart({
  items,
  unit,
}: {
  items: PieChartItem[];
  unit: string;
}) {
  const total = items.reduce((sum, { value }) => sum + value, 0);

  if (total === 0) {
    return <Empty description="Nessun dato" />;
  }

  const visibleItems = items.filter(({ value }) => value > 0);
  const slices = visibleItems.map((item, index) => {
    const before = visibleItems
      .slice(0, index)
      .reduce((sum, { value }) => sum + value, 0);
    return {
      ...item,
      start: before / total,
      end: (before + item.value) / total,
    };
  });
  const title = ({ label, value }: PieChartItem) =>
    `${label}: ${value} ${unit} (${percent.format(value / total)})`;

  return (
    <div className="flex items-center gap-8">
      <svg
        viewBox="0 0 100 100"
        className="size-44 shrink-0"
        role="img"
        aria-label={items.map(title).join(', ')}
      >
        {slices.map((slice) => (
          <Tooltip key={slice.label} title={title(slice)}>
            {slices.length === 1 ? (
              <circle cx={CENTER} cy={CENTER} r={RADIUS} fill={slice.color} />
            ) : (
              <path
                d={slicePath(slice.start, slice.end)}
                fill={slice.color}
                stroke="white"
                strokeWidth={1}
                strokeLinejoin="round"
              />
            )}
          </Tooltip>
        ))}
      </svg>
      <div className="flex grow flex-col gap-2">
        {items.map((item) => (
          <div
            key={item.label}
            className="grid grid-cols-[0.75rem_1fr_3rem_4rem] items-center gap-3"
          >
            <span
              className="size-3 rounded-sm"
              style={{ backgroundColor: item.color }}
            />
            <span className="truncate text-base text-gray-600">
              {item.label}
            </span>
            <span className="text-right text-base tabular-nums">
              {item.value}
            </span>
            <span className="text-right text-base text-gray-500 tabular-nums">
              {percent.format(item.value / total)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
