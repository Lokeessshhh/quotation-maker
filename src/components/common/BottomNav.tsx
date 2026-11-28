'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, PlusCircle, User } from 'lucide-react';
import { useI18nStore } from '@/store/useI18nStore';

export default function BottomNav() {
  const pathname = usePathname();
  const { t } = useI18nStore();

  const navItems = [
    { href: '/', label: t('common.home'), icon: Home },
    { href: '/quote/new', label: t('common.new_quote'), icon: PlusCircle, isPrimary: true },
    { href: '/profile', label: t('common.profile'), icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-border-warm shadow-[0_-4px_20px_rgba(42,32,24,0.06)]">
      <div className="max-w-[420px] mx-auto flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          if (item.isPrimary) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center text-primary min-h-[48px] min-w-[64px] pressable-btn"
              >
                <div className="bg-primary text-primary-ink rounded-full p-2.5 shadow-md shadow-[rgba(188,75,34,0.35)] -mt-5 hover:bg-primary-hover active:bg-primary-active transition">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold mt-0.5 text-primary">{item.label}</span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center min-h-[48px] min-w-[64px] transition ${
                isActive ? 'text-primary font-bold' : 'text-ink-muted hover:text-ink font-medium'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] mt-1">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
