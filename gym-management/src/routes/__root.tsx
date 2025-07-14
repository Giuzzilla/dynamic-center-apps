import {
  createRootRoute,
  Outlet,
  useRouterState,
} from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';

import '../styles/index.css';

import { Breadcrumb, Layout } from 'antd';
import { useMemo } from 'react';
import { AppSidebar, pages } from '@/components/app-sidebar';

export const Route = createRootRoute({
  component: () => {
    const routeContext = useRouterState();

    const mainPageVerbose = useMemo(() => {
      const url = routeContext.location.href;

      const capitalize = (s: string) => {
        const words = s.split(' ');

        return words
          .map((word) => {
            const firstLetter = word.charAt(0).toUpperCase();

            return `${firstLetter}${word.slice(1)}`;
          })
          .join(' ');
      };

      return (
        pages.find((route) => route.url.slice(1) === url.split('/')[1])
          ?.title || capitalize(url.split('/')[1].replace('_', ' '))
      );
    }, [routeContext]);

    return (
      <>
        <Layout className=" bg-white">
          <AppSidebar currentRoute={routeContext.location.pathname} />
          <div className="w-full ">
            <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
              <div className="flex items-center gap-2 px-4">
                <Breadcrumb
                  items={[{ title: mainPageVerbose ? mainPageVerbose : '' }]}
                />
              </div>
            </header>
            <main className="container mx-10">
              <Outlet />
            </main>
          </div>
        </Layout>
        <TanStackRouterDevtools />
      </>
    );
  },
});
