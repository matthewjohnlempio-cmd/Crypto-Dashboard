'use client';
import { useState, useEffect } from "react";
import { FaInfoCircle } from "react-icons/fa";

export default function DashboardAlert() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Show the alert on first load
    setVisible(true);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed top-6 right-6 z-50 w-80 sm:w-96 bg-yellow-50 dark:bg-yellow-900 border border-yellow-400 dark:border-yellow-600 rounded-lg shadow-lg p-4 flex flex-col gap-3 animate-slideIn">
      <div className="flex items-start gap-2">
        <FaInfoCircle className="text-yellow-500 dark:text-yellow-300 w-6 h-6 flex-shrink-0" />
        <div className="flex-1 text-sm text-yellow-800 dark:text-yellow-200">
          <p className="font-medium">Notice:</p>
          <p className="mt-1 text-xs">
            This dashboard is powered by the free CoinGecko API. Free APIs have rate limits, so sometimes market data may not load immediately. 
            If you see missing or delayed data, keep refreshing the page — the website itself is working fine.
          </p>
        </div>
        <button
          onClick={() => setVisible(false)}
          className="ml-2 text-yellow-600 dark:text-yellow-300 hover:text-yellow-800 dark:hover:text-yellow-100 transition-colors font-bold"
          aria-label="Close alert"
        >
          ×
        </button>
      </div>
    </div>
  );
}
