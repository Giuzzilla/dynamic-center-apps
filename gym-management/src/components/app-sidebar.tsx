import { Link } from '@tanstack/react-router';
import { Badge, Layout, Menu, Tag } from 'antd';
import {
  ChartColumn,
  ClockArrowUp,
  Files,
  Settings2,
  UsersRound,
} from 'lucide-react';
import logo from '@/assets/logo.png';

const { Sider } = Layout;

export const pages = [
  {
    title: 'Clienti',
    url: '/clienti',
    icon: UsersRound,
  },
  {
    title: (
      <>
        Documenti <Tag className="text-xs text-gray-400">Soon</Tag>
      </>
    ),
    url: '/documenti',
    icon: Files,
    disabled: true,
  },
  {
    title: (
      <>
        Schede <Tag className="text-xs text-gray-400">Soon</Tag>
      </>
    ),
    url: '/schede',
    icon: ClockArrowUp,
    disabled: true,
  },
  {
    title: (
      <>
        Analytics <Tag className="text-xs text-gray-400">Soon</Tag>
      </>
    ),
    url: '/analytics',
    icon: ChartColumn,
    disabled: true,
  },
  {
    title: 'Impostazioni',
    url: '/impostazioni',
    icon: Settings2,
  },
];

export function AppSidebar({ currentRoute }: { currentRoute: string }) {
  return (
    <Sider theme="light">
      <div className="grid flex-1 text-left text-sm leading-tight">
        <img src={logo} alt="Gym Logo" />
      </div>
      <Menu
        theme="light"
        mode="inline"
        className="h-full w-52"
        defaultSelectedKeys={[currentRoute.split('/')[1]]}
        items={pages.map((page) => ({
          key: page.url.split('/')[1],
          label: <Link to={page.url}>{page.title}</Link>,
          icon: <page.icon />,
          disabled: page.disabled,
        }))}
      />
    </Sider>
  );
}
