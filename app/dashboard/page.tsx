'use client';
import { useState, useEffect } from "react";
import Card from "../../components/Card";
import PriceChart from "../../components/PriceChart";
import TopCoinsTable, { Coin } from "../../components/TopCoinsTable";
import MarketCapPieChart from "../../components/MarketCapPieChart";
import { FaBitcoin, FaArrowUp, FaArrowDown, FaDollarSign } from "react-icons/fa";

export default function DashboardPage() {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCoins() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false&price_change_percentage=24h"
        );

        if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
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

        setCoins(formatted);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch coins data.");
      } finally {
        setLoading(false);
      }
    }

    fetchCoins();
  }, []);

  // Summary calculations
  const totalMarketCap = coins.reduce((sum, c) => sum + c.marketCap, 0);
  const totalVolume24h = coins.reduce((sum, c) => sum + c.volume, 0);
  const topGainer = coins.reduce((prev, curr) =>
    prev.change24h > curr.change24h ? prev : curr
  , coins[0]);
  const topLoser = coins.reduce((prev, curr) =>
    prev.change24h < curr.change24h ? prev : curr
  , coins[0]);

  const formatNumber = (num: number) => {
    if (num >= 1_000_000_000_000) return (num / 1_000_000_000_000).toFixed(2) + "T";
    if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(2) + "B";
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(2) + "M";
    if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
    return num.toString();
  };

  return (
    <>
      <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-6">
        Welcome to your Dashboard
      </h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-6">
        <Card
          title="BTC Price"
          value={loading || !coins[0] ? "Loading..." : `$${coins.find(c => c.symbol === "BTC")?.price.toLocaleString()}`}
          icon={<FaBitcoin />}
        />
        <Card
          title="Total Market Cap"
          value={loading ? "Loading..." : `$${formatNumber(totalMarketCap)}`}
          icon={<FaDollarSign />}
        />
        <Card
          title="Top Gainer (24h)"
          value={loading || !topGainer ? "Loading..." : `${topGainer.name} (${topGainer.change24h.toFixed(2)}%)`}
          icon={<FaArrowUp />}
        />
        <Card
          title="Top Loser (24h)"
          value={loading || !topLoser ? "Loading..." : `${topLoser.name} (${topLoser.change24h.toFixed(2)}%)`}
          icon={<FaArrowDown />}
        />
      </div>

      {/* Market Cap Pie Chart */}
      <MarketCapPieChart />

      {/* Price Chart */}
      <PriceChart />

      {/* Top Coins Table */}
      <TopCoinsTable />

      {error && <p className="text-red-500 mt-4">{error}</p>}
    </>
  );
}
