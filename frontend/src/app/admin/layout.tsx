'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { motion } from 'framer-motion';
import { Shield, Loader2, Menu, X, PanelLeft } from 'lucide-react';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import BrandLogo from '@/components/ui/BrandLogo';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { user, loading, signOut } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [authorized, setAuthorized] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

    // Keyboard shortcuts
    useKeyboardShortcuts([
        {
            key: 'd',
            ctrl: true,
            action: () => router.push('/admin'),
            description: 'Go to Dashboard'
        },
        {
            key: 'u',
            ctrl: true,
            action: () => router.push('/admin/users'),
            description: 'Go to Users'
        },
        {
            key: 'c',
            ctrl: true,
            action: () => router.push('/admin/conversations'),
            description: 'Go to Conversations'
        },
        {
            key: 'a',
            ctrl: true,
            action: () => router.push('/admin/analytics'),
            description: 'Go to Analytics'
        },
        {
            key: 'l',
            ctrl: true,
            action: () => router.push('/admin/logs'),
            description: 'Go to Logs'
        },
        {
            key: 's',
            ctrl: true,
            action: () => router.push('/admin/settings'),
            description: 'Go to Settings'
        },
        {
            key: 'b',
            ctrl: true,
            action: () => router.push('/chat'),
            description: 'Back to App'
        }
    ]);

    useEffect(() => {
        if (!loading) {
            if (!user) {
                router.push('/login');
            } else if (user.role !== 'admin') {
                // Not an admin, redirect to chat
                router.push('/chat');
            } else {
                setAuthorized(true);
            }
        }
    }, [user, loading, router]);

    const handleLogout = async () => {
        await signOut();
        router.push('/login');
    };

    if (loading || !authorized) {
        return (
            <div className="min-h-screen bg-[#000000] flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center"
                >
                    <div className="w-16 h-16 bg-gradient-to-br from-[#00a859] to-[#00a859] rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Shield className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex items-center justify-center gap-2 text-gray-400">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Verifying access...</span>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="h-dvh bg-gray-50 dark:bg-[#000000] flex overflow-hidden transition-colors">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div className={`fixed lg:static inset-y-0 left-0 z-50 transition-all duration-300 overflow-hidden shrink-0 ${
                sidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64 lg:translate-x-0'
            } ${desktopSidebarOpen ? 'lg:w-64' : 'lg:w-0 lg:border-none'}`}>
                <AdminSidebar
                    user={user}
                    onLogout={handleLogout}
                    onClose={() => {
                        if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
                            setDesktopSidebarOpen(false);
                        } else {
                            setSidebarOpen(false);
                        }
                    }}
                />
            </div>

            {/* Main Content */}
            <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden relative">
                {/* Desktop Re-open Sidebar Button when collapsed */}
                {!desktopSidebarOpen && (
                    <button
                        type="button"
                        onClick={() => setDesktopSidebarOpen(true)}
                        className="hidden lg:flex items-center gap-2 fixed top-4 left-4 z-30 p-2 rounded-xl bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 shadow-sm hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        title="Open sidebar"
                        aria-label="Open sidebar"
                    >
                        <PanelLeft className="w-5 h-5" />
                    </button>
                )}
                {/* Mobile Header */}
                <div className="lg:hidden sticky top-0 z-30 bg-white dark:bg-[#0a0a0a] border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex items-center justify-between transition-colors">
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                        aria-label="Toggle admin sidebar"
                    >
                        {sidebarOpen ? (
                            <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                        ) : (
                            <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                        )}
                    </button>
                    <div className="flex items-center gap-2">
                        <BrandLogo variant="dark" className="h-7 w-auto dark:hidden" />
                        <BrandLogo variant="light" className="h-7 w-auto hidden dark:block" />
                        <span className="text-gray-900 dark:text-white font-semibold">Admin console</span>
                    </div>
                </div>
                <div className="min-h-full">
                    {children}
                </div>
            </main>
        </div>
    );
}
