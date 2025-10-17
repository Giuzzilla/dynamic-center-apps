import {
  createRootRoute,
  Outlet,
  useRouter,
  useRouterState,
} from '@tanstack/react-router';

import '../styles/index.css';

import { Layout } from 'antd';
import { useCallback, useEffect } from 'react';
import { AppSidebar } from '@/components/app-sidebar';
import { useStore } from '@/hooks/use-store';

// const COUNTDOWN = 5;

export const Route = createRootRoute({
  component: () => {
    const routeContext = useRouterState();
    const router = useRouter();

    const { showHidden, setShowHidden } = useStore();

    // const [countdown, setCountdown] = useState(COUNTDOWN);

    const keydownHandler = useCallback(
      (event: KeyboardEvent) => {
        if (['k', 'K'].includes(event.key) && event.ctrlKey) {
          event.preventDefault();
          setShowHidden(!showHidden);
        }

        if (['r', 'R'].includes(event.key) && event.ctrlKey) {
          event.preventDefault();
          router.navigate({
            to: '/clienti',
          });
        }
      },
      [router, showHidden, setShowHidden],
    );

    // const resetCountdown = useCallback(() => setCountdown(COUNTDOWN), []);

    useEffect(() => {
      document.addEventListener('keydown', keydownHandler);
      // document.addEventListener('keydown', resetCountdown);
      // document.addEventListener('click', resetCountdown);

      return () => {
        document.removeEventListener('keydown', keydownHandler);
      };
    }, [keydownHandler]); //  [hideOnKeydown, resetCountdown]);

    // useEffect(() => {
    //   if (!showHidden) return;
    //   const interval = setInterval(() => {
    //     console.log(countdown);
    //     if (countdown <= 0) {
    //       setShowHidden(false);
    //       setCountdown(COUNTDOWN);
    //     } else {
    //       setCountdown(countdown - 1);
    //     }
    //   }, 1000);

    //   return () => clearInterval(interval);
    // }, [showHidden, countdown, setShowHidden]);

    return (
      <Layout className="bg-white">
        <AppSidebar currentRoute={routeContext.location.pathname} />
        <main className="container mx-10 pt-10 w-full">
          <Outlet />
        </main>
      </Layout>
    );
  },
});
