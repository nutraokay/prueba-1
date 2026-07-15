import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TrendPoint } from "../lib/stats";

interface TrendChartProps {
  data: TrendPoint[];
}

export function TrendChart({ data }: TrendChartProps) {
  const hasData = data.some((d) => d.cravingCount > 0 || d.positiveCount > 0);

  return (
    <div className="rounded-3xl bg-white/80 p-5 shadow-sm ring-1 ring-eucalipto-100 backdrop-blur sm:p-6">
      <h3 className="mb-1 text-sm font-semibold text-eucalipto-900">Tendencia — últimas 8 semanas</h3>
      <p className="mb-4 text-xs text-eucalipto-500">
        La idea es ver la línea rosada bajar con el tiempo, y la verde acompañarte.
      </p>
      {hasData ? (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e1efe7" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#5c9b7a" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#5c9b7a" }} />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #c3dfd0",
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                type="monotone"
                dataKey="cravingCount"
                name="Cravings"
                stroke="#d95f8c"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="positiveCount"
                name="Positivas"
                stroke="#5c9b7a"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="py-10 text-center text-sm text-eucalipto-400">
          Aún no hay suficientes registros para mostrar una tendencia.
        </p>
      )}
    </div>
  );
}
