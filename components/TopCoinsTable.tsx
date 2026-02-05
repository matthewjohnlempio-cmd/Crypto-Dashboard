'use client';

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { Sparklines, SparklinesLine } from "react-sparklines";

export type Coin = {
  id: string;
  market_cap_rank: number;
  name: string;
  symbol: string;
  image: string;
  price: number;
  marketCap: number;
  volume: number;
  change24h: number;
  sparkline7d: number[];
};

const CACHE_KEY = "topcoins_table_cache";

export default function TopCoinsTable() {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Coin;
    direction: "asc" | "desc";
  } | null>(null);

  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const columns = [
    "market_cap_rank",
    "name",
    "price",
    "change24h",
    "marketCap",
    "volume",
    "sparkline7d",
  ] as const;

  async function fetchCoins() {
    try {
      const res = await fetch(
        "https://api.coingecko.com/api/v3/coins/markets" +
          "?vs_currency=usd&order=market_cap_desc&per_page=10&page=1" +
          "&sparkline=true&price_change_percentage=24h"
      );

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();

      const formatted: Coin[] = data.map((coin: any) => ({
        id: coin.id,
        market_cap_rank: coin.market_cap_rank,
        name: coin.name,
        symbol: coin.symbol.toUpperCase(),
        image: coin.image,
        price: coin.current_price,
        marketCap: coin.market_cap,
        volume: coin.total_volume,
        change24h: coin.price_change_percentage_24h ?? 0,
        sparkline7d: coin.sparkline_in_7d?.price ?? [],
      }));

      // Cache the data
      sessionStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ data: formatted, timestamp: Date.now() })
      );

      setCoins(formatted);
    } catch (err) {
      console.warn("Failed to fetch live coins, checking cache…");

      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        setCoins(parsed.data);
      } else {
        setCoins([]);
        setError("Coin data temporarily unavailable.");
      }
    }
  }

  useEffect(() => {
    fetchCoins();
  }, []);

  const [error, setError] = useState<string | null>(null);

  const sortCoins = (key: keyof Coin) => {
    let direction: "asc" | "desc" = "asc";

    if (sortConfig?.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }

    const sorted = [...coins].sort((a, b) => {
      const aValue = a[key];
      const bValue = b[key];

      if (typeof aValue === "string" && typeof bValue === "string") {
        return direction === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === "number" && typeof bValue === "number") {
        return direction === "asc" ? aValue - bValue : bValue - aValue;
      }

      return 0;
    });

    setCoins(sorted);
    setSortConfig({ key, direction });
  };

  const formatNumber = (num: number) => {
    if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(2) + "B";
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(2) + "M";
    if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
    return num.toString();
  };

  return (
    <div
      className={`mt-6 rounded-lg shadow-md overflow-x-auto transition-colors duration-300
        ${isDark ? "bg-gray-900 text-gray-200" : "bg-white text-gray-800"}`}
    >
      {/* Alert box if no data */}
      {error && (
        <div className="mt-2 p-3 border border-yellow-400 bg-yellow-50 dark:bg-yellow-900 dark:border-yellow-600 rounded-md text-yellow-800 dark:text-yellow-200 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <p>{error}</p>
          <button
            onClick={() => {
              setError(null);
              fetchCoins();
            }}
            className="px-4 py-1 rounded bg-yellow-400 dark:bg-yellow-600 text-white hover:bg-yellow-500 dark:hover:bg-yellow-500 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      <table className="min-w-full table-auto">
        <thead className={isDark ? "bg-gray-800" : "bg-gray-50"}>
          <tr>
            {columns.map((col) => (
              <th
                key={col}
                onClick={() => sortCoins(col)}
                className={`px-4 py-3 text-left cursor-pointer select-none
                  ${isDark
                    ? "text-gray-300 hover:text-green-400"
                    : "text-gray-600 hover:text-green-500"}`}
              >
                {col === "market_cap_rank"
                  ? "RANK"
                  : col === "name"
                  ? "COIN"
                  : col === "change24h"
                  ? "24H %"
                  : col === "marketCap"
                  ? "MARKET CAP"
                  : col === "volume"
                  ? "VOLUME(24H)"
                  : col === "sparkline7d"
                  ? "7D TREND"
                  : col.toUpperCase()}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {coins.map((coin) => (
            <tr
              key={coin.id}
              className={`border-b transition-colors
                ${isDark ? "hover:bg-gray-800" : "hover:bg-gray-100"}`}
            >
              <td className="px-4 py-2">{coin.market_cap_rank}</td>

              <td className="px-4 py-2 flex items-center gap-2">
                <img
                  src={coin.image}
                  alt={coin.name}
                  className="w-6 h-6 rounded-full"
                />
                {coin.name} ({coin.symbol})
              </td>

              <td className="px-4 py-2">${coin.price.toLocaleString()}</td>

              <td
                className={`px-4 py-2 font-medium ${
                  coin.change24h >= 0 ? "text-green-500" : "text-red-500"
                }`}
              >
                {coin.change24h.toFixed(2)}%
              </td>

              <td className="px-4 py-2">${formatNumber(coin.marketCap)}</td>
              <td className="px-4 py-2">${formatNumber(coin.volume)}</td>

              <td className="px-4 py-2 w-32">
                <Sparklines data={coin.sparkline7d} width={100} height={30}>
                  <SparklinesLine
                    color={coin.change24h >= 0 ? "green" : "red"}
                    style={{ strokeWidth: 2, fill: "transparent" }}
                  />
                </Sparklines>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Footer: Powered by CoinGecko */}
      <div
        className={`text-xs text-center py-2 ${
          isDark ? "text-gray-400" : "text-gray-500"
        }`}
      >
        Powered by{" "}
        <a
          href="https://www.coingecko.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-green-500"
        >
          CoinGecko
        </a>
      </div>
    </div>
  );
}
