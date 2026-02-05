'use client';
import { useState, useEffect } from "react";
import type { ChartOptions } from "chart.js";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { useTheme } from "next-themes";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

type PricePoint = [number, number];

const rangeToDays = {
  "24H": 1,
  "7D": 7,
  "30D": 30,
};

const coins = [
  { id: "BTCUSDT", label: "Bitcoin (BTC)", color: "rgb(34,197,94)" },
  { id: "ETHUSDT", label: "Ethereum (ETH)", color: "rgb(59,130,246)" },
  { id: "BNBUSDT", label: "Binance Coin (BNB)", color: "rgb(234,179,8)" },
];

export default function PriceChart() {
  const [range, setRange] = useState<"24H" | "7D" | "30D">("24H");
  const [priceData, setPriceData] = useState<Record<string, number[]>>({});
  const [labels, setLabels] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    async function fetchAllPrices() {
      setLoading(true);
      setError(null);

      try {
        const interval = range === "24H" ? "1h" : range === "7D" ? "6h" : "1d";
        const limit = rangeToDays[range] * (24 / (interval === "1h" ? 1 : interval === "6h" ? 6 : 24));

        const allPrices: Record<string, number[]> = {};
        let labelPoints: string[] = [];

        for (const coin of coins) {
          const res = await fetch(
            `https://api.binance.com/api/v3/klines?symbol=${coin.id}&interval=${interval}&limit=${limit}`
          );

          if (!res.ok) {
            setError(`Failed to fetch ${coin.label}: HTTP ${res.status}`);
            setLoading(false);
            return;
          }

          const data: any[][] = await res.json();

          if (!data || data.length === 0) {
            setError(`No data for ${coin.label}`);
            setLoading(false);
            return;
          }

          allPrices[coin.id] = data.map((p) => parseFloat(p[4])); // closing price

          // Only set labels once (all coins should have same timestamps)
          if (labelPoints.length === 0) {
            labelPoints = data.map((p) => {
              const date = new Date(p[0]);
              if (range === "24H") return `${date.getHours()}:00`;
              return `${date.getMonth() + 1}/${date.getDate()}`;
            });
          }
        }

        setPriceData(allPrices);
        setLabels(labelPoints);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch data. Try again later.");
      } finally {
        setLoading(false);
      }
    }

    if (mounted) fetchAllPrices();
  }, [range, mounted]);

  const data = {
    labels,
    datasets: coins.map((coin) => ({
      label: coin.label,
      data: priceData[coin.id] || [],
      borderColor: coin.color,
      backgroundColor: isDark
        ? coin.color.replace("rgb", "rgba").replace(")", ",0.3)")
        : coin.color.replace("rgb", "rgba").replace(")", ",0.2)"),
      tension: 0.4,
    })),
  };

  const options: ChartOptions<"line"> = {
    responsive: true,
    plugins: {
      legend: {
        labels: { color: isDark ? "#E5E7EB" : "#374151" },
      },
    },
    scales: {
      x: {
        ticks: { color: isDark ? "#E5E7EB" : "#374151" },
        grid: { color: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)" },
      },
      y: {
        ticks: { color: isDark ? "#E5E7EB" : "#374151" },
        grid: { color: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)" },
      },
    },
    animation: { duration: 1000, easing: "easeOutQuart" },
  };

  return (
    <div
      className={`p-6 rounded-lg shadow-md mt-6 transition-colors duration-300 ${
        isDark ? "bg-gray-800" : "bg-white"
      }`}
    >
      {/* Time range selector */}
      <div className="flex gap-4 mb-4">
        {(["24H", "7D", "30D"] as const).map((r) => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={`px-3 py-1 rounded transition-colors duration-200 ${
              range === r
                ? "bg-green-500 text-white"
                : isDark
                ? "bg-gray-700 text-gray-200 hover:bg-gray-600"
                : "bg-gray-200 text-gray-800 hover:bg-gray-300"
            }`}
          >
            {r === "24H" ? "Last 24 Hours" : r === "7D" ? "Last 7 Days" : "Last 30 Days"}
          </button>
        ))}
      </div>

      {/* Chart */}
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <Line data={data} options={options} />
      )}

      <p className={`mt-3 text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}>
        Powered by Binance (free public API)
      </p>
    </div>
  );
}
