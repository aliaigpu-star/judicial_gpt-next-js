'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    MessageSquare,
    BarChart3,
    Settings,
    LogOut,
    ArrowLeft,
    FileText,
    Sun,
    Moon,
    ThumbsUp,
    ClipboardList,
    CreditCard,
    X,
    PanelLeftClose
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import BrandLogo from '@/components/ui/BrandLogo';

interface AdminSidebarProps {
    user: {
        name?: string;
        email?: string;
        avatarUrl?: string;
    } | null;
    onLogout: () => void;
    onClose?: () => void;
}

const navGroups = [
    {
        label: 'Overview',
        items: [
            { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
            { href: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
        ],
    },
    {
        label: 'Manage',
        items: [
            { href: '/admin/users', icon: Users, label: 'Users' },
            { href: '/admin/conversations', icon: MessageSquare, label: 'Conversations' },
        ],
    },
    {
        label: 'AI Quality',
        items: [
            { href: '/admin/feedback', icon: ThumbsUp, label: 'Feedback' },
            { href: '/admin/quiz', icon: ClipboardList, label: 'Quiz' },
        ],
    },
    {
        label: 'System',
        items: [
            { href: '/admin/billing', icon: CreditCard, label: 'Billing' },
            { href: '/admin/logs', icon: FileText, label: 'Logs' },
            { href: '/admin/settings', icon: Settings, label: 'Settings' },
        ],
    },
];

export default function AdminSidebar({ user, onLogout, onClose }: AdminSidebarProps) {
    const pathname = usePathname();
    const { resolvedTheme, toggleTheme } = useTheme();

    const isActive = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href));

    return (
        <div className="h-full w-64 flex flex-col bg-white dark:bg-[#0a0a0a] border-r border-gray-200 dark:border-gray-800/80 transition-colors">
            {/* Brand */}
            <div className="h-16 px-4 sm:px-5 flex items-center justify-between gap-2 border-b border-gray-200 dark:border-gray-800/80">
                <div className="flex items-center gap-3 min-w-0">
                    <BrandLogo variant={resolvedTheme === 'dark' ? 'light' : 'dark'} className="h-10 w-auto shrink-0" />
                    <div className="leading-tight min-w-0">
                        <p className="text-[15px] font-black tracking-tight text-gray-900 dark:text-white truncate">
                            Judicial<span className="text-[#00a859]">GPT</span>
                        </p>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-gray-500">Admin console</p>
                    </div>
                </div>
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-colors shrink-0"
                        title="Close sidebar"
                        aria-label="Close sidebar"
                    >
                        <X className="w-5 h-5 lg:hidden" />
                        <PanelLeftClose className="w-4 h-4 hidden lg:block" />
                    </button>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
                {navGroups.map(group => (
                    <div key={group.label}>
                        <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">{group.label}</p>
                        <div className="space-y-0.5">
                            {group.items.map(item => {
                                const active = isActive(item.href);
                                return (
                                    <Link key={item.href} href={item.href} onClick={onClose}>
                                        <div
                                            className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${active
                                                ? 'bg-[#00a859]/10 text-gray-900 dark:text-white font-medium'
                                                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-gray-200'
                                                }`}
                                        >
                                            {active && <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#00a859]" />}
                                            <item.icon className={`w-[18px] h-[18px] ${active ? 'text-[#00a859]' : ''}`} />
                                            <span>{item.label}</span>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Footer */}
            <div className="p-3 border-t border-gray-200 dark:border-gray-800/80 space-y-1">
                <Link href="/chat" onClick={onClose}>
                    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-gray-200 transition-colors">
                        <ArrowLeft className="w-[18px] h-[18px]" />
                        Back to app
                    </div>
                </Link>
                <button
                    onClick={toggleTheme}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-gray-200 transition-colors"
                    title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
                >
                    {resolvedTheme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
                    {resolvedTheme === 'dark' ? 'Light mode' : 'Dark mode'}
                </button>

                <div className="mt-2 flex items-center gap-3 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-gray-200 dark:border-gray-800/80 px-3 py-2.5">
                    {user?.avatarUrl ? (
                        <img src={user.avatarUrl} alt="" className="w-9 h-9 rounded-full object-cover" />
                    ) : (
                        <div className="w-9 h-9 rounded-full bg-[#0c7a4b] flex items-center justify-center text-white text-sm font-semibold">
                            {(user?.name?.[0] || user?.email?.[0] || 'A').toUpperCase()}
                        </div>
                    )}
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user?.name || 'Admin'}</p>
                        <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    </div>
                    <button
                        onClick={onLogout}
                        className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-red-500/10 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                        title="Sign out"
                    >
                        <LogOut className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
