'use client';

import { Toaster as HotToaster, toast as hotToast } from 'react-hot-toast';
import { CheckCircle2, XCircle, AlertTriangle, Info } from 'lucide-react';

export function Toaster() {
  return (
    <HotToaster
      position="top-center"
      reverseOrder={false}
      toastOptions={{
        duration: 4000,
        style: {
          background: '#1E293B',
          color: '#F1F5F9',
          borderRadius: '10px',
          padding: '14px 16px',
          fontSize: '14px',
          fontWeight: 500,
          boxShadow: '0 10px 15px -3px rgba(0,0,0,0.2)',
          maxWidth: '400px',
        },
        success: {
          style: {
            background: '#1E293B',
            color: '#F1F5F9',
          },
          iconTheme: {
            primary: '#10B981',
            secondary: '#1E293B',
          },
        },
        error: {
          style: {
            background: '#1E293B',
            color: '#F1F5F9',
          },
          iconTheme: {
            primary: '#EF4444',
            secondary: '#1E293B',
          },
        },
      }}
    />
  );
}

export const toast = {
  success: (message: string) =>
    hotToast.success(message, {
      icon: <CheckCircle2 className="w-5 h-5 text-secondary" />,
      style: {
        background: '#1E293B',
        color: '#F1F5F9',
        borderRadius: '10px',
        padding: '14px 16px',
        fontSize: '14px',
        fontWeight: 500,
        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.2)',
      },
    }),

  error: (message: string) =>
    hotToast.error(message, {
      icon: <XCircle className="w-5 h-5 text-danger" />,
      style: {
        background: '#1E293B',
        color: '#F1F5F9',
        borderRadius: '10px',
        padding: '14px 16px',
        fontSize: '14px',
        fontWeight: 500,
        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.2)',
      },
    }),

  warning: (message: string) =>
    hotToast(message, {
      icon: <AlertTriangle className="w-5 h-5 text-amber" />,
      style: {
        background: '#1E293B',
        color: '#F1F5F9',
        borderRadius: '10px',
        padding: '14px 16px',
        fontSize: '14px',
        fontWeight: 500,
        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.2)',
      },
    }),

  info: (message: string) =>
    hotToast(message, {
      icon: <Info className="w-5 h-5 text-primary" />,
      style: {
        background: '#1E293B',
        color: '#F1F5F9',
        borderRadius: '10px',
        padding: '14px 16px',
        fontSize: '14px',
        fontWeight: 500,
        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.2)',
      },
    }),

  loading: (message: string) => hotToast.loading(message),

  dismiss: (id?: string) => hotToast.dismiss(id),
};
