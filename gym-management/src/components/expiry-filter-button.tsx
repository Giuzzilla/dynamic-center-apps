import { Badge, Button, Checkbox, Popover } from 'antd';
import type { ReactNode } from 'react';

export type ExpiryFilter = { expiring: boolean; expired: boolean };

export function ExpiryFilterButton({
  title,
  note,
  icon,
  expiringCount,
  expiredCount,
  value,
  onChange,
}: {
  title: string;
  note: string;
  icon: ReactNode;
  expiringCount: number;
  expiredCount: number;
  value: ExpiryFilter;
  onChange: (value: ExpiryFilter) => void;
}) {
  return (
    <Popover
      trigger="click"
      placement="bottomRight"
      title={title}
      content={
        <div className="flex flex-col gap-2">
          <Checkbox
            checked={value.expiring}
            onChange={(e) => onChange({ ...value, expiring: e.target.checked })}
          >
            <span className="flex items-center gap-2">
              In scadenza (entro 7 giorni)
              <Badge count={expiringCount} showZero color="orange" />
            </span>
          </Checkbox>
          <Checkbox
            checked={value.expired}
            onChange={(e) => onChange({ ...value, expired: e.target.checked })}
          >
            <span className="flex items-center gap-2">
              Scaduti
              <Badge count={expiredCount} showZero color="red" />
            </span>
          </Checkbox>
          <div className="text-sm text-gray-500 max-w-64">{note}</div>
        </div>
      }
    >
      <span className="relative inline-block">
        <Button
          size="large"
          type={value.expiring || value.expired ? 'primary' : 'default'}
          aria-label={title}
        >
          {icon}
        </Button>
        <Badge
          count={expiringCount}
          color="orange"
          className="absolute -top-2 -left-2"
        />
        <Badge
          count={expiredCount}
          color="red"
          className="absolute -top-2 -right-2"
        />
      </span>
    </Popover>
  );
}
