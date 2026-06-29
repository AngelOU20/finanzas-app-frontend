import '@fontsource-variable/public-sans';
import '@/global.css';

import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';

import { MotionLazy } from '@/components/animate';
import {
  defaultSettings,
  SettingsDrawer,
  SettingsProvider,
} from '@/components/settings';
import { queryClient } from '@/config/queryClient';
import { router } from '@/routes/AppRouter';
import { ThemeProvider } from '@/theme/theme-provider';

/**
 * Subset de defaults visible en el drawer. El drawer de Minimals decide
 * qué toggles mostrar según las keys que reciba — al sacar `direction`
 * ocultamos el toggle "Right to left" (no usamos RTL, todo el contenido
 * está en español/LTR). El campo sigue existiendo en el store para que
 * `theme-provider` lo lea, solo no aparece como control en la UI.
 */
// eslint-disable-next-line no-unused-vars
const { direction, ...drawerDefaults } = defaultSettings;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SettingsProvider>
      <ThemeProvider>
        <MotionLazy>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <QueryClientProvider client={queryClient}>
              <SettingsDrawer defaultSettings={drawerDefaults} />
              <RouterProvider router={router} />
              <ReactQueryDevtools initialIsOpen={false} />
            </QueryClientProvider>
          </LocalizationProvider>
        </MotionLazy>
      </ThemeProvider>
    </SettingsProvider>
  </StrictMode>,
);
