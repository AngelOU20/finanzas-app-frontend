# Finanzas App — Frontend

App de finanzas personales en React 19 + Vite + MUI v9 conectada a un backend Django 6 + DRF + JWT. UI basada en el template oficial **Minimals.cc** v7.6.1 adaptado a nuestra arquitectura.

---

## Stack

| Capa | Tecnología |
|---|---|
| Build | Vite 8 + Rolldown |
| UI Kit | Material UI v9 + Minimals.cc (adaptado) |
| Router | React Router v7 (data mode, `createBrowserRouter`) |
| State servidor | TanStack Query v5 |
| State cliente | Zustand (con `persist`) |
| HTTP | Axios (con interceptors JWT) |
| Forms | react-hook-form + yup (`@hookform/resolvers/yup`) |
| Iconos | Iconify (set Solar mayormente) |
| Charts | apexcharts + react-apexcharts |
| Fechas | dayjs + @mui/x-date-pickers |
| Animaciones | motion (ex framer-motion) con `<MotionLazy>` provider |

**Backend**: Django 6 en `http://localhost:8000/api/v0/`. Endpoints documentados en el README del backend.

---

## Convenciones obligatorias

### Imports

- **Siempre alias `@/`** apuntando a `src/`. Nunca `../../../theme`. Relativos solo dentro del mismo módulo (`./button`).
- Orden: externals → `@/`-aliased → relativos.

### Naming

- **Variables, funciones, componentes, archivos, props, hooks, stores → en INGLÉS.** Sin excepciones (`useAccounts`, no `useTiendaCuentas`).
- **JSDoc en ESPAÑOL.** Toda función/componente exportado debe tener JSDoc en español con `@param`/`@returns`.
- **README, comentarios y UI → ESPAÑOL.**
- Archivos:
  - Componentes React: `PascalCase.jsx` (`MainLayout.jsx`)
  - Hooks: `useCamelCase.js` (`useLogin.js`)
  - Stores Zustand: `<feature>.store.js`
  - Utilidades/configs: `camelCase.js`
  - Theme overrides: `camelCase.jsx`

### Clean Code

- Funciones pequeñas, una responsabilidad.
- Early returns en vez de if anidados.
- Nombres descriptivos (no `data`, `info`, `temp`).
- Constantes en `UPPER_SNAKE_CASE`, agrupadas en `@/config/constants` o `@/features/<x>/constants.js`.
- Evitar comentarios obvios; el código se explica solo.

### Patrones de diseño

- **Container / Presentational**: `features/<x>/pages/` componen y obtienen datos; `features/<x>/components/` son puros.
- **Custom Hooks** para lógica reutilizable (`useLogin`, `useTransactions`, `useDashboardData`).
- **Repository pattern light**: `features/<x>/api.js` centraliza axios; componentes nunca llaman a axios directo.
- **Single source of truth**:
  - Servidor → TanStack Query
  - UI / sesión → Zustand
  - Efímero → `useState`

---

## Estructura

```
src/
├── _mock/                  # Mock data factory (heredado de Minimals)
├── assets/                 # data/ (countries), illustrations/ (SVG), icons/
├── auth/                   # Adapter useMockedUser (puente a useMe de RHF)
├── components/             # Comunes: iconify, settings/, nav-section/, hook-form/, etc.
├── config/
│   ├── avatars.js          # Catálogo 25 avatars (webp en public/avatars/)
│   ├── constants.js        # STORAGE_KEYS, ROUTES, API_PATHS, QUERY_KEYS
│   └── queryClient.js      # QueryClient de TanStack
├── features/               # Módulos de negocio (1 carpeta por feature)
│   ├── auth/               # login/register/me/changePassword/updateMe/deleteMe
│   ├── categorias/         # CRUD categorías
│   ├── cuentas/            # CRUD cuentas
│   ├── home/               # OverviewFinanceView con widgets reales
│   ├── nav/                # useNavMenu (sidebar desde backend)
│   ├── profile/            # Wrappers de la sección Account de Minimals
│   └── transacciones/      # CRUD transacciones (INCOME/EXPENSE/TRANSFER)
├── icons/
│   ├── index.jsx           # 13 iconos legacy con API SvgIcon (CheckOutlined, etc.)
│   └── registry.js         # Mapping backend-key → solar:icon-name
├── layouts/
│   ├── auth-split/         # Layout login/register (split-screen)
│   ├── dashboard/          # MainLayout con sidebar + header
│   ├── core/               # Primitives layout (HeaderSection, MainSection, LayoutSection)
│   └── components/         # account-drawer, settings-button, searchbar, etc.
├── locales/                # Stub i18n (todo en español, no hay traducciones)
├── routes/
│   ├── routes.js           # Composición principal
│   ├── AppRouter.jsx       # createBrowserRouter
│   ├── paths.js            # paths.dashboard.*
│   ├── components/         # RouterLink wrapper
│   └── hooks/              # usePathname, useRouter
├── sections/               # Vistas heredadas de Minimals (account, overview, etc.)
├── stores/
│   ├── auth.store.js       # Zustand persist: user, accessToken, refreshToken
│   └── settings.store.js   # Zustand persist: mode, primaryColor, navLayout, etc.
├── theme/                  # MUI theme adaptado de Minimals
├── utils/
│   ├── axiosInstance.js    # Interceptors JWT (refresh con cola anti-thundering-herd)
│   ├── format-number.js    # fNumber, fCurrency, fPercent, fShortenNumber
│   └── format-time.js
├── global-config.js        # CONFIG.appName, etc.
├── global.css              # Reset + simplebar import + body flex layout
└── main.jsx                # Providers (Settings → Theme → MotionLazy → Locale → Query → Router)
```

---

## Patrón de un módulo en `features/`

Cada feature replica la misma estructura para que sea predecible:

```
features/<modulo>/
├── api.js              # axios calls (objeto exportado: get/list/create/update/remove)
├── constants.js        # enums, labels, opciones para selects
├── index.js            # barrel: export { <modulo>Routes, hooks principales }
├── routes.jsx          # lazy-loaded route object
├── utils.js            # helpers específicos del módulo (opcional)
├── hooks/
│   ├── use<Recurso>s.js          # query list
│   ├── use<Recurso>.js           # query detail
│   ├── useCreate<Recurso>.js     # mutation (invalida list)
│   ├── useUpdate<Recurso>.js     # mutation (invalida list + detail)
│   └── useDelete<Recurso>.js     # mutation (invalida list)
├── schemas/
│   └── <recurso>Schema.js        # yup schema (replicando validaciones del backend)
├── components/
│   ├── <Recurso>Card.jsx
│   ├── ConfirmDeleteDialog.jsx
│   └── IconPicker.jsx, ColorPicker.jsx (si aplica)
└── pages/
    ├── <Recurso>sListPage.jsx
    └── <Recurso>FormPage.jsx       # crear + editar (router con :id opcional)
```

**Convenciones de las páginas**:
- Toda página de lista/edit envuelve con `<DashboardContent>` (de `@/layouts/dashboard`).
- Headings con `<CustomBreadcrumbs heading="..." links={[...]} action={...}>`.
- Formularios siguen el patrón de Minimals `tour/new`: cards colapsables con `<CardHeader>` + `<Collapse>`, `<Typography variant="subtitle2">` arriba de cada field, `maxWidth: { xs: 720, xl: 880 }` y `mx: 'auto'` para centrar.

---

## Backend integration

### Base URL y auth
- Base: `http://localhost:8000/api/v0/`
- JWT en `Authorization: Bearer <access_token>`
- **Access expira en 15 min** — el interceptor de `axiosInstance` refresca automáticamente con cola anti-thundering-herd.
- **Refresh rota**: cada uso devuelve un nuevo refresh. Logout lo blacklistea.

### Endpoints actuales (resumen)

| Recurso | Endpoints |
|---|---|
| `/users/` | register, login, refresh, logout, me (GET/PATCH/DELETE), change-password |
| `/menu/` | GET (filtrado server-side por rol) |
| `/categories/` | CRUD (`?kind=INCOME|EXPENSE`) |
| `/accounts/` | CRUD (`?type=`, `?include_archived=`) + soft-delete |
| `/transactions/` | CRUD con filtros (`kind`, `category`, `account`, `month`, `year`, `date_from`, `date_to`, `amount_min`, `amount_max`, `tag`, `search`) |

### Decimales y dinero
- Backend devuelve `Decimal` como **string** (`"1500000.00"`) para no perder precisión.
- Frontend usa `parseFloat()` solo al mostrar (con `formatBalance` / `formatAmount`); envía como string también.

### Fechas
- Backend usa `DateField` (sin timezone) en formato `YYYY-MM-DD`.
- Frontend usa **dayjs** internamente y formatea con `.format('YYYY-MM-DD')` antes de enviar.
- **NUNCA** usar `new Date().toISOString().slice(0,10)` — devuelve UTC y rompe en zonas con offset negativo (Lima, Buenos Aires). Usar `dayjs()` o helpers locales.

### Balances de cuenta
- `account.current_balance` lo mantiene el backend **automáticamente** al crear/editar/eliminar transacciones (atomic + select_for_update).
- Fórmula: `current_balance = initial_balance + Σ(INCOME) − Σ(EXPENSE) + Σ(TRANSFER in) − Σ(TRANSFER out)`.
- Frontend NUNCA modifica `current_balance` directamente.

### Filtrado por usuario
- 404 en lugar de 403 cuando se intenta acceder a un recurso de otro user (el backend oculta su existencia).

---

## Theme & settings

- **Settings persistidos en Zustand** (`useSettingsStore`): mode, primaryColor, contrast, direction, fontSize, fontFamily, navLayout, navColor, compactLayout.
- `SettingsDrawer` de Minimals consume ese store vía adapter `useSettingsContext()` que tiene **la misma API** que el contexto original de Minimals — así no hay que patchear los 30+ componentes copiados.
- **Toggle "Right to left" oculto**: en `main.jsx` se filtra `direction` del `defaultSettings` que recibe el drawer.
- Theme dinámico: `buildTheme({ mode, preset, contrast })` se reconstruye en `<ThemeProvider>` cuando cambia el store. `<MotionLazy>` envuelve todo para que las animaciones de Minimals funcionen.

---

## Forms

### Patrón
- `react-hook-form` + `yupResolver` (zod queda solo para vistas legacy de Minimals que no reescribimos).
- Errores del backend se mapean a `setError(field, { type: 'server', message })` con `parseBackendError()`.
- Cada feature tiene su `parseBackendError` (mismo shape, distintos `KNOWN_FIELDS`).

### Fields de Minimals usados (`@/components/hook-form`)
- `Field.Text`, `Field.DatePicker`, `Field.Autocomplete`, `Field.Switch`, `Field.Phone`, `Field.CountrySelect`, `Field.UploadAvatar`, `Field.RadioGroup`, `Field.Checkbox`...
- **No usamos** `Field.Code` (mui-one-time-password-input) ni `Field.Editor` (tiptap) — quedaron desactivados en `fields.jsx` para no traer 5 deps pesadas.
- Para inputs de etiquetas: `Field.Autocomplete multiple freeSolo` con `options={[...]}` + `disableCloseOnSelect` + `slotProps={{ chip: { color: 'info' } }}`.

### Tags / Autocomplete (MUI v9)
- **Importante**: el `<TextField>` dentro de `renderInput` debe recibir `slotProps={{ ...params.slotProps, ... }}` para preservar la ref del Popper y el endAdornment del chevron. Si lo pisás, el dropdown no abre.

---

## Iconos

- **Set principal**: Solar (de Iconify), modo bold-duotone.
- Backend manda **keys lógicas** (`wallet`, `tag`, `money-bag`, etc.) → frontend traduce en `@/icons/registry` a `solar:<id>`.
- Para agregar uno nuevo: editar `src/icons/registry.js` y comunicar el key al backend.
- Hay un set de iconos pre-bundleados offline en `components/iconify/icon-sets.js` (~50 iconos comunes). El resto se carga online desde la API de Iconify (cacheado por el browser).

---

## Patrones aprendidos / gotchas

### MUI v9 cambios respecto a v7 (Minimals base)
- `Autocomplete renderInput` params: `inputProps` → `slotProps.htmlInput`, `InputProps` → `slotProps.input`. Tratamos de mantener compat con ambos.
- `Stack alignItems="X"` puede tener bugs con `useFlexGap: true` en algunos casos — usar `<Stack sx={{ alignItems: 'X' }}>` en su lugar.

### Animaciones de Minimals
- Usan `motion` v12 con LazyMotion. **Requiere** `<MotionLazy>` envolviendo el árbol — sin eso los `m.*` components renderizan estáticos (sin animación). Está montado en `main.jsx`.

### Sidebar bug del padding
- El `<ul>` default tiene `padding-left: 40px` que se acumula en el nav. Ya está reseteado en `global.css` con `ul { margin: 0; padding: 0; list-style-type: none; }`. **No tocar.**

### Cache de Vite
- Cuando aparece "Failed to fetch dynamically imported module" o "Outdated Optimize Dep": borrar `node_modules/.vite` y restart `npm run dev`.

### React Compiler warnings
- RHF dispara warning `react-hooks/incompatible-library` para `watch()` y `setValue`. Es esperado — está silenciado en `eslint.config.js` para `src/features/**/pages/**` y `src/features/**/components/**`.

---

## Comandos

```bash
npm run dev       # Vite dev server en :5173
npm run build     # Production build (output: dist/)
npm run lint      # ESLint
```

Para resetear caches después de cambios grandes:
```bash
rm -rf node_modules/.vite && npm run dev
```

---

## Próximos pasos / lo pendiente

- **Transacciones recurrentes**: backend nuevo (model `RecurringTransaction` + cron job). Spec ya enviada al backend dev.
- **Notifications real**: hoy `toast` de `@/components/snackbar` es no-op (console.log). Sumar `notistack` o `react-hot-toast`.
- **Búsqueda global ⌘K**: el dialog existe pero está vacío. Implementar búsqueda contra `/transactions/`, `/categories/`, `/accounts/`.
- **Admin users CRUD**: solo si se va a la versión multi-usuario.
- **Endpoint dashboard summary** (opcional): si crece el volumen, pedirlo al backend para no traer todas las transacciones del año en cada home.
