import { QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from '@/routes/AppRoutes';
import { apiClient } from '@/services/apiClient';
import { queryClient } from '@/services/queryClient';
import { useAuthStore } from '@/store/authStore';
import type { AuthTokenResponse } from '@/types/api';

function AuthBootstrap() {
  const { setAuth, setInitialized } = useAuthStore();

  useEffect(() => {
    apiClient
      .post<AuthTokenResponse>('/auth/refresh')
      .then((res) => setAuth(res.data.access_token, res.data.user))
      .catch(() => setInitialized(true));
  }, [setAuth, setInitialized]);

  return null;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthBootstrap />
          <AppRoutes />
        </BrowserRouter>
      </QueryClientProvider>
    </MotionConfig>
  );
}

export default App;
