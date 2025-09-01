import { Link } from '@tanstack/react-router';
import { Layout, Menu, Tag } from 'antd';
import { ChartColumn, Settings2, UsersRound } from 'lucide-react';
import { useState } from 'react';
import logo from '@/assets/logo.jpg';
import { useStore } from '@/hooks/use-store';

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

  const { showHidden } = useStore();
  return (
    <>
      {showHidden && (
        <div
          style={{
            position: 'fixed',
            zIndex: 1000,
            bottom: '10px',
            right: '10px',
            color: 'white',
            backgroundColor: 'black',
            padding: '5px 10px',
          }}
        >
          N
        </div>
      )}
      <Sider
        collapsible
        onCollapse={() => setIsCollapsed(!isCollapsed)}
        theme="light"
      >
        <div className="leading-tight">
          <Link to="/">
            <img src={logo} alt="Gym Logo" />
          </Link>
        </div>

        <Menu
          theme="light"
          mode="inline"
          className="h-full w-52"
          selectedKeys={
            currentRoute !== '/' ? [currentRoute.split('/')[1]] : []
          }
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
    </>
  );
}
