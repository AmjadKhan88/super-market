import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import App from './App';
import store from '@/app/store';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30 * 1000,
    },
    mutations: {
      retry: 0,
    },
  },
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
          <Toaster
            position="top-center"
            gutter={10}
            containerStyle={{ top: 90 }}
            toastOptions={{
              duration: 3500,
              style: {
                background: '#141414',
                color: '#fff',
                borderRadius: '9999px',
                padding: '10px 18px',
                fontSize: '13px',
                fontWeight: 500,
                boxShadow: '0 18px 40px -24px rgba(20,20,20,0.6)',
              },
              success: {
                iconTheme: { primary: '#c9a87c', secondary: '#141414' },
              },
              error: {
                iconTheme: { primary: '#fca5a5', secondary: '#141414' },
              },
            }}
          />
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  </StrictMode>
);
