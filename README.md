# Finanzas App — Frontend

Aplicación web para la gestión de finanzas personales. Construida con React 19 y Vite, consume la API REST del backend [finanzas-app-backend](../finanzas-app-backend) que expone autenticación con JWT y, próximamente, las features de cuentas, transacciones y reportes.

## Stack

| Tecnología              | Versión | Rol                                              |
| ----------------------- | ------- | ------------------------------------------------ |
| React                   | 19      | Librería de UI                                   |
| Vite                    | 8       | Bundler y dev server                             |
| Material UI             | 7       | Sistema de componentes con tema personalizado    |
| React Router            | 7       | Routing en modo Data (`createBrowserRouter`)     |
| Zustand                 | 5       | Estado de UI y cliente                           |
| TanStack Query          | 5       | Estado del servidor (cache, refetch, mutaciones) |
| Axios                   | 1.x     | Cliente HTTP con interceptors JWT                |
| react-hook-form + yup   | —       | Formularios con validación de schemas            |
| dayjs + x-date-pickers  | —       | Manipulación de fechas y date pickers            |
| @fontsource/public-sans | —       | Fuente tipográfica                               |

## Requisitos previos

- **Node.js** 20 o superior
- **npm** 10 o superior
- **Backend Django** corriendo en `http://localhost:8000` (ver [README del backend](../finanzas-app-backend/README.md))

## Instalación

```bash
# 1. Instalar dependencias
npm install

# 2. Crear el archivo de variables de entorno
# (ya existe .env.development; ajustar si el backend corre en otro host)

# 3. Levantar el dev server
npm run dev
```

La app queda disponible en `http://localhost:5173`. El backend ya tiene CORS configurado para ese origen.

## Scripts disponibles

| Comando             | Descripción                                              |
| ------------------- | -------------------------------------------------------- |
| `npm run dev`       | Levanta el dev server con HMR en `http://localhost:5173` |
| `npm run build`     | Compila la app a producción en `dist/`                   |
| `npm run build:dev` | Compila la app en modo desarrollo                        |
| `npm run lint`      | Ejecuta ESLint sobre todo el código                      |
| `npm run preview`   | Sirve el build de producción para verificación local     |

## Variables de entorno

| Variable       | Descripción                    | Ejemplo                        |
| -------------- | ------------------------------ | ------------------------------ |
| `VITE_API_URL` | Base URL de la API del backend | `http://localhost:8000/api/v0` |

Las variables se cargan según el modo (`.env.development`, `.env.production`).

## Estructura de carpetas

```
src/
├── components/                # Componentes compartidos entre features (ej. ProtectedRoute)
├── config/
│   ├── constants.js           # Constantes globales (storage keys, rutas, paths de API)
│   └── queryClient.js         # Configuración de TanStack Query
├── features/                  # Módulos por dominio
│   ├── auth/
│   │   ├── api.js             # Llamadas HTTP del feature (Repository pattern)
│   │   ├── hooks/             # useLogin, useRegister, useLogout, useMe, useChangePassword
│   │   ├── pages/             # LoginPage, RegisterPage
│   │   └── schemas/           # Schemas yup para los formularios
│   └── home/
│       └── HomePage.jsx
├── hooks/                     # Custom hooks reutilizables (cross-feature)
├── layouts/
│   ├── AuthLayout.jsx         # Layout para rutas públicas (login, registro)
│   └── MainLayout.jsx         # Layout para rutas protegidas (AppBar, perfil, logout)
├── routes/
│   ├── routes.js              # Definición de rutas como objetos
│   └── AppRouter.jsx          # createBrowserRouter
├── stores/
│   └── auth.store.js          # Store de Zustand con persistencia en localStorage
├── theme/
│   ├── components/            # Overrides por componente de Material UI
│   ├── colors.js              # Paleta de colores
│   ├── shadows.js             # Sombras estándar y personalizadas
│   ├── themeOptions.js        # Tipografía, breakpoints, shape, spacing
│   ├── index.js               # Composición final con createTheme
│   └── AppTheme.jsx           # ThemeProvider + CssBaseline + fuentes
├── utils/
│   └── axiosInstance.js       # Cliente axios con interceptors JWT
└── main.jsx                   # Punto de entrada (providers + RouterProvider)
```

## Convenciones de código

1. **Imports con alias `@/`** — usar `@/theme`, `@/stores/auth.store`, `@/utils/axiosInstance`. Imports relativos (`./button`) solo dentro de la misma carpeta.
2. **Nombres en inglés** — variables, funciones, componentes, archivos y props en inglés (`useAuthStore`, `MainLayout`, `fetchTransactions`).
3. **JSDoc en español** — la documentación de funciones y componentes (`/** ... */`) va en español.
4. **README en español** — la documentación del proyecto se escribe en español.
5. **Clean Code** — nombres descriptivos, funciones pequeñas con una sola responsabilidad, early returns, sin comentarios obvios. Constantes en `UPPER_SNAKE_CASE` agrupadas en `@/config/constants.js`.
6. **Patrones aplicados**:
   - **Container/Presentational**: páginas dentro de `features/<feature>/` separan lógica (hooks) de presentación.
   - **Custom Hooks**: encapsulan lógica reutilizable (`useLogin`, `useMe`).
   - **Repository pattern**: `features/<feature>/api.js` centraliza llamadas HTTP. Los componentes nunca llaman axios directamente.
   - **Composition over inheritance**: layouts y componentes con children/slots.
   - **Single source of truth**: estado del servidor en TanStack Query, estado de UI en Zustand, estado efímero en `useState`.
7. **Convenciones de archivos**:
   - Componentes React: `PascalCase.jsx` (`MainLayout.jsx`).
   - Hooks: `useCamelCase.js` (`useLogin.js`).
   - Stores Zustand: `<feature>.store.js` (`auth.store.js`).
   - Utils/configs: `camelCase.js` (`axiosInstance.js`).
   - Theme overrides: `camelCase.jsx` (`button.jsx`).

## Integración con el backend

La app consume los siguientes endpoints (todos bajo `/api/v0/`):

| Endpoint                  | Método | Auth   | Hook                |
| ------------------------- | ------ | ------ | ------------------- |
| `/users/register/`        | POST   | No     | `useRegister`       |
| `/users/login/`           | POST   | No     | `useLogin`          |
| `/users/login/refresh/`   | POST   | No     | (interceptor axios) |
| `/users/logout/`          | POST   | Bearer | `useLogout`         |
| `/users/me/`              | GET    | Bearer | `useMe`             |
| `/users/change-password/` | POST   | Bearer | `useChangePassword` |

### Manejo de JWT

- El access token (15 min de vida) se persiste en `localStorage` junto con el refresh token (1 día, rota en cada uso).
- El **request interceptor** de axios inyecta `Authorization: Bearer <access>` automáticamente.
- El **response interceptor** detecta `401`, llama a `/users/login/refresh/`, actualiza ambos tokens (rotación) y reintenta la request original. Si el refresh falla, limpia la sesión y redirige a `/login`.
- Si varias requests reciben `401` simultáneamente, solo se ejecuta **un** refresh y las demás esperan en una cola — evita el "thundering herd".
- En el logout se envía el refresh token al backend para que entre a la **blacklist** y no pueda reutilizarse.

## Próximas iteraciones

- Página `/profile` y formulario de cambio de contraseña.
- Features de finanzas: cuentas, transacciones, categorías, reportes.
- Pantalla de "olvidé mi contraseña" (requiere endpoint en backend).
- Tests con Vitest + React Testing Library.
