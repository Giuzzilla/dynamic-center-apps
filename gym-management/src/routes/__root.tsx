import {
  createRootRoute,
  Outlet,
  useRouterState,
} from '@tanstack/react-router';
// import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';

import '../styles/index.css';

import { App as AntdApp, Layout } from 'antd';
import { AppSidebar } from '@/components/app-sidebar';

export const Route = createRootRoute({
  component: () => {
    const routeContext = useRouterState();

    return (
      <Layout className="bg-white">
        <AppSidebar currentRoute={routeContext.location.pathname} />
        <main className="container mx-10 py-10 w-full">
          <Outlet />
        </main>
      </Layout>
    );
  },
});
