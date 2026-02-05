'use client';
import { useState, useEffect } from "react";
import Card from "../../components/Card";
import PriceChart from "../../components/PriceChart";
import TopCoinsTable, { Coin } from "../../components/TopCoinsTable";
import MarketCapPieChart from "../../components/MarketCapPieChart";
import DashboardAlert from "../../components/DashboardAlert";
import { FaBitcoin, FaArrowUp, FaArrowDown, FaDollarSign } from "react-icons/fa";

const CACHE_KEY = "dashboard_coins_cache";

export default function DashboardPage() {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchCoins() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false&price_change_percentage=24h"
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

      sessionStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ data: formatted, timestamp: Date.now() })
      );

      setCoins(formatted);
    } catch (err) {
      console.warn("Live fetch failed, checking cache…");

      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        setCoins(parsed.data);
      } else {
        setError(
          "Market data temporarily unavailable. This can happen if the API is down or rate-limited. You can try reloading the page."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCoins();
  }, []);

  // Safe calculations
  const totalMarketCap = coins.reduce((sum, c) => sum + c.marketCap, 0);
  const topGainer = coins.length
    ? coins.reduce((a, b) => (a.change24h > b.change24h ? a : b))
    : null;
  const topLoser = coins.length
    ? coins.reduce((a, b) => (a.change24h < b.change24h ? a : b))
    : null;

  const formatNumber = (num: number) => {
    if (num >= 1e12) return (num / 1e12).toFixed(2) + "T";
    if (num >= 1e9) return (num / 1e9).toFixed(2) + "B";
    if (num >= 1e6) return (num / 1e6).toFixed(2) + "M";
    if (num >= 1e3) return (num / 1e3).toFixed(1) + "K";
    return num.toString();
  };

  const btc = coins.find(c => c.symbol === "BTC");

  return (
    <>
      <DashboardAlert />

      <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-6">
        Welcome to your Dashboard
      </h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-6">
        <Card
          title="BTC Price"
          value={btc ? `$${btc.price.toLocaleString()}` : "—"}
          icon={<FaBitcoin />}
        />
        <Card
          title="Total Market Cap"
          value={coins.length ? `$${formatNumber(totalMarketCap)}` : "—"}
          icon={<FaDollarSign />}
        />
        <Card
          title="Top Gainer (24h)"
          value={topGainer ? `${topGainer.name} (${topGainer.change24h.toFixed(2)}%)` : "—"}
          icon={<FaArrowUp />}
        />
        <Card
          title="Top Loser (24h)"
          value={topLoser ? `${topLoser.name} (${topLoser.change24h.toFixed(2)}%)` : "—"}
          icon={<FaArrowDown />}
        />
      </div>

      <MarketCapPieChart />
      <PriceChart />
      <TopCoinsTable />

      {/* Error Alert with Reload */}
      {error && (
        <div className="mt-6 p-4 border border-yellow-400 bg-yellow-50 dark:bg-yellow-900 dark:border-yellow-600 rounded-md text-yellow-800 dark:text-yellow-200 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <p>{error}</p>
          <button
            onClick={fetchCoins}
            className="px-4 py-1 rounded bg-yellow-400 dark:bg-yellow-600 text-white hover:bg-yellow-500 dark:hover:bg-yellow-500 transition-colors"
          >
            Reload
          </button>
        </div>
      )}
    </>
  );
}
