'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

type CardProps = {
  title: string;
  value: string;
  icon?: React.ReactNode; // optional icon
};

export default function Card({ title, value, icon }: CardProps) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const isDark = resolvedTheme === 'dark';

  return (
    <div
      className={`
        p-5 flex items-center justify-between rounded-lg
        shadow-md hover:scale-105 hover:shadow-xl transition-all duration-300 ease-in-out
        ${isDark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-800'}
      `}
    >
      <div>
        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{title}</p>
        <h2 className="text-xl font-bold mt-1">{value}</h2>
      </div>
      {icon && (
        <div
          className={`
            text-2xl transition-colors duration-300
            ${isDark ? 'text-gray-400 group-hover:text-green-400' : 'text-gray-400 group-hover:text-green-500'}
          `}
        >
          {icon}
        </div>
      )}
    </div>
  );
}
