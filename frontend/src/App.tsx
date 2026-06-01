import { ToastProvider } from '@/context/ToastContext';

import { DashboardPage } from '@/pages/DashboardPage';
import { Toaster } from '@/components/ui/Toaster';

export default function App() {
  return (
    <ToastProvider>
      <DashboardPage />
      <Toaster />
    </ToastProvider>
  );
}