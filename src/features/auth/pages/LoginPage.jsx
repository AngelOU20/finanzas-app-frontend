import { useState } from "react";
import { useForm } from "react-hook-form";
import { useBoolean } from "minimal-shared/hooks";
import { yupResolver } from "@hookform/resolvers/yup";

import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import { useLocation, useNavigate } from "react-router";

import { Iconify } from "@/components/iconify";
import { Form, Field } from "@/components/hook-form";
import { ROUTES } from "@/config/constants";
import { useLogin } from "@/features/auth/hooks/useLogin";
import { loginSchema } from "@/features/auth/schemas/loginSchema";
import { FormHead } from "@/auth/components/form-head";
import { RouterLink } from "@/routes/components";

const DEFAULT_VALUES = { username: "", password: "" };

/**
 * Convierte un error de axios en un mensaje legible para el usuario.
 * Prioriza códigos HTTP conocidos (401, 429) y luego intenta extraer
 * el primer mensaje de campo del payload del backend.
 *
 * @param {object} error - Error capturado en la mutación.
 * @returns {string} Mensaje listo para mostrar.
 */
const extractErrorMessage = (error) => {
  const status = error?.response?.status;
  if (status === 401) return "Usuario o contraseña incorrectos";
  if (status === 429)
    return "Demasiados intentos. Espera un momento e intenta de nuevo";

  const data = error?.response?.data;
  if (typeof data === "string") return data;
  if (data?.detail) return data.detail;
  if (data && typeof data === "object") {
    const firstKey = Object.keys(data)[0];
    const value = data[firstKey];
    if (Array.isArray(value)) return value[0];
    if (typeof value === "string") return value;
  }
  return "No se pudo iniciar sesión. Intenta de nuevo";
};

/**
 * Página de inicio de sesión.
 * Estructura visual basada en `jwt-sign-in-view` de Minimals,
 * conectada a nuestro `useLogin` (TanStack Query) + schema yup.
 *
 * @returns {JSX.Element} Formulario de login.
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useLogin();
  const showPassword = useBoolean();
  const [errorMessage, setErrorMessage] = useState(null);

  const methods = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit((values) => {
    setErrorMessage(null);
    login.mutate(values, {
      onSuccess: () => {
        const redirectTo = location.state?.from ?? ROUTES.HOME;
        navigate(redirectTo, { replace: true });
      },
      onError: (error) => setErrorMessage(extractErrorMessage(error)),
    });
  });

  const renderForm = () => (
    <Box sx={{ gap: 3, display: "flex", flexDirection: "column" }}>
      <Field.Text
        name="username"
        label="Usuario"
        autoComplete="username"
        autoFocus
        slotProps={{ inputLabel: { shrink: true } }}
      />

      <Box sx={{ gap: 1.5, display: "flex", flexDirection: "column" }}>
        <Field.Text
          name="password"
          label="Contraseña"
          autoComplete="current-password"
          type={showPassword.value ? "text" : "password"}
          slotProps={{
            inputLabel: { shrink: true },
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={showPassword.onToggle}
                    edge="end"
                    aria-label={
                      showPassword.value
                        ? "Ocultar contraseña"
                        : "Mostrar contraseña"
                    }
                  >
                    <Iconify
                      icon={
                        showPassword.value
                          ? "solar:eye-bold"
                          : "solar:eye-closed-bold"
                      }
                    />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />

        <Link
          component={RouterLink}
          href="#"
          variant="body2"
          color="inherit"
          sx={{ alignSelf: "flex-end" }}
        >
          ¿Olvidaste tu contraseña?
        </Link>
      </Box>

      <Button
        fullWidth
        color="inherit"
        size="large"
        type="submit"
        variant="contained"
        loading={isSubmitting || login.isPending}
        loadingIndicator="Ingresando..."
      >
        Iniciar sesión
      </Button>
    </Box>
  );

  return (
    <>
      <FormHead
        title="Inicia sesión en tu cuenta"
        description={
          <>
            {`¿No tenés cuenta? `}
            <Link
              component={RouterLink}
              href={ROUTES.REGISTER}
              variant="subtitle2"
            >
              Crear una cuenta
            </Link>
          </>
        }
        sx={{ textAlign: { xs: "center", md: "left" } }}
      />

      {!!errorMessage && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errorMessage}
        </Alert>
      )}

      <Form methods={methods} onSubmit={onSubmit}>
        {renderForm()}
      </Form>
    </>
  );
}
