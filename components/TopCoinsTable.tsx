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

  useEffect(() => {
    async function fetchCoins() {
      try {
        const res = await fetch(
          "https://api.coingecko.com/api/v3/coins/markets" +
            "?vs_currency=usd&order=market_cap_desc&per_page=10&page=1" +
            "&sparkline=true&price_change_percentage=24h"
        );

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
          sparkline7d: coin.sparkline_in_7d.price,
        }));

        setCoins(formatted);
      } catch (error) {
        console.error("Failed to fetch coins", error);
      }
    }

    fetchCoins();
  }, []);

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
