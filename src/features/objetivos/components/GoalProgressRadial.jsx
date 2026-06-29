import { Box } from "@mui/material";
import { useTheme } from "@mui/material/styles";

import { Chart, useChart } from "@/components/chart";

/**
 * Progress radial (donut con 1 valor) para mostrar el avance de un
 * objetivo. Renderiza el porcentaje grande en el centro y un track
 * coloreado según el progreso.
 *
 * Usa apexcharts vía la wrapper `Chart` de Minimals.
 *
 * @param {object} props - Props del componente.
 * @param {number} props.value - 0-100.
 * @param {string} [props.color] - Hex personalizado del track. Si no se pasa,
 *   usa `primary.main` del theme.
 * @param {number} [props.size=160] - Diámetro en px.
 * @param {string} [props.label] - Label debajo del valor. Si vacío, no se muestra.
 * @returns {JSX.Element} Chart radial.
 */
export default function GoalProgressRadial({
  value,
  color,
  size = 160,
  label = "",
}) {
  const theme = useTheme();
  const trackColor = color || theme.palette.primary.main;

  const chartOptions = useChart({
    chart: { sparkline: { enabled: true } },
    colors: [trackColor],
    fill: {
      type: "gradient",
      gradient: {
        colorStops: [
          { offset: 0, color: trackColor, opacity: 0.8 },
          { offset: 100, color: trackColor, opacity: 1 },
        ],
      },
    },
    stroke: { lineCap: "round" },
    plotOptions: {
      radialBar: {
        hollow: { size: "64%" },
        track: {
          background: theme.palette.action.hover,
          strokeWidth: "100%",
        },
        dataLabels: {
          name: {
            offsetY: 24,
            color: theme.palette.text.secondary,
            fontSize: theme.typography.caption.fontSize,
            fontWeight: 500,
          },
          value: {
            offsetY: -8,
            color: theme.palette.text.primary,
            fontSize: theme.typography.h4.fontSize,
            fontWeight: 700,
            formatter: (v) => `${Math.round(v)}%`,
          },
        },
      },
    },
    labels: [label],
  });

  return (
    <Box sx={{ width: size, height: size, mx: "auto" }}>
      <Chart
        type="radialBar"
        series={[Math.max(0, Math.min(100, value))]}
        options={chartOptions}
        sx={{ width: size, height: size }}
      />
    </Box>
  );
}
