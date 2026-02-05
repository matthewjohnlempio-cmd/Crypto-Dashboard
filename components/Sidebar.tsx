'use client';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import {
  FaTachometerAlt,
  FaChartLine,
  FaRegCreditCard,
  FaCog,
  FaBars,
  FaReact,
} from 'react-icons/fa';
import { SiNextdotjs, SiTailwindcss, SiFramer } from 'react-icons/si';
import { LuScanEye } from 'react-icons/lu';
import { SiBinance } from "react-icons/si";
import { GiGecko } from "react-icons/gi";

const linkBase =
  'group flex items-center rounded-md transition-all duration-200 cursor-pointer';

export default function Sidebar() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const isDark = resolvedTheme === 'dark';

  const links = [
    { label: 'Dashboard', href: '/dashboard', icon: <FaTachometerAlt /> },
    { label: 'Analytics', href: '#', icon: <FaChartLine /> },
    { label: 'Subscriptions', href: '#', icon: <FaRegCreditCard /> },
    { label: 'Settings', href: '#', icon: <FaCog /> },
  ];

  return (
    <aside
      className={`
        transition-all duration-300
        ${collapsed ? 'w-20' : 'w-64'}
        min-h-screen flex flex-col p-4 border-r
        ${isDark
          ? 'bg-gray-950 text-gray-200 border-gray-800'
          : 'bg-white text-gray-800 border-gray-200'}
      `}
    >
      {/* Collapse button */}
      <div
        onClick={() => setCollapsed(!collapsed)}
        className={`
          mb-8 cursor-pointer flex items-center
          ${collapsed ? 'justify-center' : 'justify-between'}
        `}
      >
        {!collapsed && (
          <h2 className="text-2xl font-bold tracking-wide">DEMO SITE</h2>
        )}

        <div
          className={`
            flex items-center justify-center w-10 h-10 rounded-md
            transition-transform duration-300
            ${collapsed ? 'rotate-90 scale-110' : 'rotate-0 scale-100'}
            ${isDark ? 'hover:bg-gray-900' : 'hover:bg-gray-100'}
          `}
        >
          <FaBars size={20} />
        </div>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-2">
        {links.map(({ label, href, icon }) => (
          <a
            key={label}
            href={href}
            className={`
              ${linkBase}
              ${collapsed ? 'justify-center px-2 py-3' : 'px-3 py-2'}
              ${isDark
                ? 'text-gray-400 hover:text-white hover:bg-gray-900'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}
            `}
          >
            <span className="flex items-center justify-center w-10 h-10">
              {icon}
            </span>

            {!collapsed && <span className="ml-2">{label}</span>}
          </a>
        ))}
      </nav>

      {/* Footer */}
<div className="mt-auto pt-4 border-t border-gray-200 dark:border-gray-800">
  {!collapsed ? (
    <div className="text-xs text-gray-500 dark:text-gray-400 space-y-3">
      {/* Author */}
      <div className="flex items-center justify-center gap-2 font-medium">
        <LuScanEye className="text-green-500" />
        <span>Made by Matthew John</span>
      </div>

      {/* Built with */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-lg">
        {/* Tech stack */}
        <FaReact className="text-sky-400" title="React" />
        <SiNextdotjs
          className={isDark ? 'text-white' : 'text-black'}
          title="Next.js"
        />
        <SiTailwindcss className="text-cyan-400" title="Tailwind CSS" />
        <SiFramer className="text-pink-500" title="Framer Motion" />

        {/* Data sources */}
        <GiGecko className="text-green-600" title="CoinGecko API" />
        <SiBinance className="text-yellow-400" title="Binance API" />
      </div>
    </div>
  ) : (
    <div className="flex flex-col items-center gap-3 text-lg text-gray-400">
      <LuScanEye className="text-green-500" />
      <FaReact className="text-sky-400" />
      <SiNextdotjs className={isDark ? 'text-white' : 'text-black'} />
      <SiTailwindcss className="text-cyan-400" />
      <SiFramer className="text-pink-500" />
      <GiGecko className="text-green-600" />
      <SiBinance className="text-yellow-400" />
    </div>
  )}
</div>

    </aside>
  );
}
