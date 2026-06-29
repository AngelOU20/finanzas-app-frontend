import { Box } from '@mui/material';

/**
 * Ilustración decorativa para el panel de bienvenida del layout de auth.
 * Representa de forma abstracta un dashboard financiero con tarjetas
 * de estadísticas y una línea de gráfico, usando la paleta del tema.
 *
 * @returns {JSX.Element} SVG con la ilustración del dashboard.
 */
export default function AuthIllustration() {
  return (
    <Box sx={{ position: 'relative', width: '100%', maxWidth: 480 }}>
      <svg
        viewBox="0 0 480 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: 'auto', display: 'block' }}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="auth-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00A76F" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#00A76F" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="auth-card" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#28323D" />
            <stop offset="100%" stopColor="#1C252E" />
          </linearGradient>
          <linearGradient id="auth-line" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00A76F" />
            <stop offset="100%" stopColor="#5BE49B" />
          </linearGradient>
          <linearGradient id="auth-shape" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5BE49B" />
            <stop offset="100%" stopColor="#00A76F" />
          </linearGradient>
        </defs>

        <ellipse cx="240" cy="180" rx="220" ry="160" fill="url(#auth-glow)" />

        <circle cx="80" cy="80" r="28" fill="url(#auth-shape)" opacity="0.4" />
        <circle cx="420" cy="290" r="36" fill="url(#auth-shape)" opacity="0.3" />
        <circle cx="395" cy="55" r="12" fill="#5BE49B" opacity="0.7" />

        <rect
          x="60"
          y="70"
          width="360"
          height="220"
          rx="20"
          fill="url(#auth-card)"
          stroke="rgba(145,158,171,0.16)"
          strokeWidth="1"
        />

        <rect x="80" y="92" width="160" height="12" rx="6" fill="rgba(145,158,171,0.32)" />
        <rect x="80" y="112" width="100" height="8" rx="4" fill="rgba(145,158,171,0.16)" />

        <rect x="80" y="138" width="100" height="60" rx="10" fill="rgba(0,167,111,0.18)" />
        <rect x="92" y="156" width="48" height="6" rx="3" fill="rgba(255,255,255,0.4)" />
        <rect x="92" y="172" width="64" height="10" rx="3" fill="#00A76F" />

        <rect x="190" y="138" width="100" height="60" rx="10" fill="rgba(91,228,155,0.12)" />
        <rect x="202" y="156" width="48" height="6" rx="3" fill="rgba(255,255,255,0.4)" />
        <rect x="202" y="172" width="56" height="10" rx="3" fill="#5BE49B" />

        <rect x="300" y="138" width="100" height="60" rx="10" fill="rgba(255,255,255,0.05)" />
        <rect x="312" y="156" width="48" height="6" rx="3" fill="rgba(255,255,255,0.4)" />
        <rect x="312" y="172" width="40" height="10" rx="3" fill="rgba(255,255,255,0.7)" />

        <rect x="80" y="210" width="320" height="64" rx="10" fill="rgba(255,255,255,0.03)" />

        <path
          d="M95 258 Q140 220 175 235 T245 230 Q280 230 320 215 T390 220"
          stroke="url(#auth-line)"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />

        <circle cx="175" cy="235" r="3" fill="#00A76F" />
        <circle cx="245" cy="230" r="3" fill="#00A76F" />
        <circle cx="320" cy="215" r="3" fill="#00A76F" />
        <circle cx="390" cy="220" r="4" fill="#5BE49B" />
      </svg>
    </Box>
  );
}
