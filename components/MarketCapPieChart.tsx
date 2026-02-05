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

const CACHE_KEY = "piechart_coins_cache";

export default function MarketCapPieChart() {
  const [coins, setCoins] = useState<Coin[]>([]);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchTopCoins() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=5&page=1"
      );

      if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);

      const data = await res.json();

      const topCoins: Coin[] = data.map((coin: any, idx: number) => ({
        id: coin.id,
        name: coin.name,
        symbol: coin.symbol.toUpperCase(),
        marketCap: coin.market_cap,
        color: ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"][idx],
      }));

      // Cache the data
      sessionStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ data: topCoins, timestamp: Date.now() })
      );

      setCoins(topCoins);
    } catch (err) {
      console.warn("Failed to fetch live pie chart data, checking cache…");

      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        setCoins(parsed.data);
      } else {
        setError(
          "Market cap data temporarily unavailable. API may be down or rate-limited."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTopCoins();
  }, []);

  const data = {
    labels: coins.map((c) => `${c.name} (${c.symbol})`),
    datasets: [
      {
        data: coins.map((c) => c.marketCap),
        backgroundColor: coins.map((c) => c.color),
        hoverOffset: 15,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: 10 },
    plugins: {
      legend: {
        position: "right" as const,
        labels: {
          color: isDark ? "#E5E7EB" : "#374151",
          usePointStyle: true,
          pointStyle: "circle",
          padding: 15,
        },
      },
      tooltip: { enabled: true, position: "nearest" as const },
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
          isDark
            ? "text-gray-200 hover:text-green-400"
            : "text-gray-800 hover:text-green-500"
        }`}
      >
        Top 5 Coins by Market Cap
      </h2>

      {/* Loading / Error / Chart */}
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <div className="mt-2 p-3 border border-yellow-400 bg-yellow-50 dark:bg-yellow-900 dark:border-yellow-600 rounded-md text-yellow-800 dark:text-yellow-200 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <p>{error}</p>
          <button
            onClick={fetchTopCoins}
            className="px-4 py-1 rounded bg-yellow-400 dark:bg-yellow-600 text-white hover:bg-yellow-500 dark:hover:bg-yellow-500 transition-colors"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="w-full max-w-sm h-64 mx-auto">
          <Pie data={data} options={options} />
        </div>
      )}

      <p
        className={`mt-3 text-sm text-right ${
          isDark ? "text-gray-300" : "text-gray-600"
        }`}
      >
        Powered by CoinGecko
      </p>
    </div>
  );
}
