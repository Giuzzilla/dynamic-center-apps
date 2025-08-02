import { Link } from '@tanstack/react-router';
import { Layout, Menu, Tag } from 'antd';
import {
  ChartColumn,
  ClockArrowUp,
  Files,
  Settings2,
  UsersRound,
} from 'lucide-react';
import { useState } from 'react';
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
  const [isCollapsed, setIsCollapsed] = useState(false);
  return (
    <Sider
      collapsible
      onCollapse={() => setIsCollapsed(!isCollapsed)}
      theme="light"
    >
      <div className="leading-tight">
        <img src={logo} alt="Gym Logo" />
      </div>
      <Menu
        theme="light"
        mode="inline"
        className="h-full w-52"
        defaultSelectedKeys={[currentRoute.split('/')[1] || 'clienti']}
        items={pages.map((page) => ({
          key: page.url.split('/')[1],
          label: <Link to={page.url}>{page.title}</Link>,
          icon: (
            <page.icon
              style={
                isCollapsed ? { marginLeft: -6, marginBottom: -2 } : undefined
              }
            />
          ),
          disabled: page.disabled,
        }))}
      />
    </Sider>
  );
}
