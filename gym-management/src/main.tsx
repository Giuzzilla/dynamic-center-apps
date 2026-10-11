import { StyleProvider } from '@ant-design/cssinjs';
import { QueryClientProvider } from '@tanstack/react-query';
import { createRouter, RouterProvider } from '@tanstack/react-router';
import { App as AntdApp, ConfigProvider } from 'antd';
import itIT from 'antd/es/locale/it_IT';
import dayjs from 'dayjs';
import 'dayjs/locale/it';
import utc from 'dayjs/plugin/utc';
import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
// Import the generated route tree
import { queryClient } from './query-client';
import { routeTree } from './routeTree.gen';

dayjs.locale('it');
dayjs.extend(utc);

// Create a new router instance
const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
});

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

// Render the app
const rootElement = document.getElementById('root');
if (rootElement && !rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
      <StyleProvider layer>
        <ConfigProvider
          locale={itIT}
          theme={{
            token: {
              colorBgContainer: '#fff',
              colorBgBase: '#fff',
              colorPrimary: '#16a34a',
              colorTextBase: '#000',
              colorLink: '#16a34a',
              fontSize: 18,
            },
            components: {
              Descriptions: {
                itemPaddingBottom: 4,
              },
              Table: {
                cellFontSize: 17,
              },
              Modal: {
                titleFontSize: 18,
              },
            },
          }}
        >
          <AntdApp>
            <QueryClientProvider client={queryClient}>
              <RouterProvider router={router} />
            </QueryClientProvider>
          </AntdApp>
        </ConfigProvider>
      </StyleProvider>
    </StrictMode>,
  );
}
