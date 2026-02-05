'use client';
import { FaMoon, FaSun, FaUserCircle } from 'react-icons/fa';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const isDark = resolvedTheme === 'dark';

  const bgColor = isDark ? 'bg-gray-900' : 'bg-white';
  const textColor = isDark ? 'text-gray-100' : 'text-gray-800';
  const userTextColor = isDark ? 'text-gray-300' : 'text-gray-500';
  const hoverBg = isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100';
  const userIconColor = isDark ? 'text-gray-300' : 'text-gray-600';

  return (
    <header
      className={`${bgColor} flex items-center justify-between px-6 h-16 shadow-md transition-colors duration-300`}
    >
      {/* Branding */}
      <h1 className={`text-lg font-semibold ${textColor}`}>
        Crypto Dashboard
      </h1>

      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          className={`p-2 rounded ${hoverBg} transition-colors duration-200`}
          aria-label="Toggle Dark Mode"
        >
          {isDark ? (
            <FaMoon className="text-gray-200 w-5 h-5" />
          ) : (
            <FaSun className="text-yellow-400 w-5 h-5" />
          )}
        </button>

        {/* User */}
        <span className={`text-sm ${userTextColor}`}>Demo User</span>
        <FaUserCircle
          className={`w-8 h-8 ${userIconColor}`}
        />
      </div>
    </header>
  );
}
