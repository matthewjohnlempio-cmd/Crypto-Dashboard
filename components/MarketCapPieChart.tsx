'use client';
import { useState, useEffect } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Pie } from "react-chartjs-2";
import { useTheme } from "next-themes";

ChartJS.register(ArcElement, Tooltip, Legend);

type Coin = {
  id: string;
  name: string;
  symbol: string;
  marketCap: number;
  color: string; // slice color
};

export default function MarketCapPieChart() {
  const [coins, setCoins] = useState<Coin[]>([]);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTopCoins() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=5&page=1"
        );

        if (!res.ok) {
          setError(`HTTP Error: ${res.status}`);
          setLoading(false);
          return;
        }

        const data = await res.json();

        const topCoins: Coin[] = data.map((coin: any, idx: number) => ({
          id: coin.id,
          name: coin.name,
          symbol: coin.symbol.toUpperCase(),
          marketCap: coin.market_cap,
          color: ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"][idx],
        }));

        setCoins(topCoins);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch market cap data.");
      } finally {
        setLoading(false);
      }
    }

    fetchTopCoins();
  }, []);

  const data = {
    labels: coins.map((c) => `${c.name} (${c.symbol})`),
    datasets: [
      {
        data: coins.map((c) => c.marketCap),
        backgroundColor: coins.map((c) => c.color),
        hoverOffset: 15, // make hover slice pop out a bit more
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false, // allow custom container size
    layout: {
      padding: 10, // prevent tooltip/hover overlap
    },
    plugins: {
      legend: {
        position: "right" as const,
        labels: {
          color: isDark ? "#E5E7EB" : "#374151",
          usePointStyle: true, // circle markers
          pointStyle: "circle",
          padding: 15,
        },
      },
      tooltip: {
        enabled: true,
        position: "nearest" as const,
      },
    },
  };

  return (
    <div
      className={`p-6 rounded-lg shadow-md mt-6 transition-colors duration-300 ${
        isDark ? "bg-gray-800" : "bg-white"
      }`}
    >
      <h2
        className={`text-lg font-semibold mb-4 transition-colors duration-200 cursor-pointer ${
          isDark ? "text-gray-200 hover:text-green-400" : "text-gray-800 hover:text-green-500"
        }`}
      >
        Top 5 Coins by Market Cap
      </h2>

      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <div className="w-full max-w-sm h-64 mx-auto">
          <Pie data={data} options={options} />
        </div>
      )}

      <p className={`mt-3 text-sm text-right ${isDark ? "text-gray-300" : "text-gray-600"}`}>
        Powered by CoinGecko
      </p>
    </div>
  );
}
