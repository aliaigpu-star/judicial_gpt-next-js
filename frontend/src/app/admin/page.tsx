'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
    Users,
    MessageSquare,
    Activity,
    Clock,
    RefreshCw,
    UserPlus,
    Search,
    ThumbsUp,
    ThumbsDown,
    ArrowRight,
    AlertTriangle,
    CreditCard
} from 'lucide-react';
import StatCard from '@/components/admin/StatCard';
import SystemStatus from '@/components/admin/SystemStatus';
import ActivityFeed from '@/components/admin/ActivityFeed';
import { adminApi, type DashboardStats, type SystemStatus as SystemStatusType, type ActivityItem, type FeedbackStats } from '@/lib/adminApi';
import Link from 'next/link';

export default function AdminDashboard() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [systemStatus, setSystemStatus] = useState<SystemStatusType | null>(null);
    const [activities, setActivities] = useState<ActivityItem[]>([]);
    const [quality, setQuality] = useState<FeedbackStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [billingAlerts, setBillingAlerts] = useState<any[]>([]);

    const loadData = useCallback(async () => {
        try {
            const [statsRes, statusRes, activityRes] = await Promise.all([
                adminApi.getDashboardStats(),
                adminApi.getSystemStatus(),
                adminApi.getActivity(10)
            ]);
            setStats(statsRes.stats);
            setSystemStatus(statusRes);
            setActivities(activityRes.activity);
            setError(null);
            // Feedback is optional: the dashboard still works if it fails.
            adminApi.getFeedbackStats().then(r => setQuality(r.stats)).catch(() => {});
            // Billing alerts (non-blocking)
            const API = process.env.NEXT_PUBLIC_API_URL || '';
            fetch(`${API}/api/billing/alerts`, { headers: { Authorization: `Bearer ${(await import('@/lib/api')).api.getToken()}` } })
                .then(r => r.ok ? r.json() : null).then(d => d && setBillingAlerts(d.alerts || [])).catch(() => {});
        } catch (err: any) {
            setError(err.message || 'Failed to load dashboard data');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadData();

        // Auto-refresh every 30 seconds
        const interval = setInterval(loadData, 30000);
        return () => clearInterval(interval);
    }, [loadData]);

    const handleRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    return (
        <div className="p-4 md:p-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-8">
                <div>
                    <motion.h1
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-2xl font-bold text-gray-900 dark:text-white"
                    >
                        Dashboard
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-gray-500 dark:text-gray-400 mt-1"
                    >
                        Overview of your JudicialGPT system
                    </motion.p>
                </div>
                <motion.div
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3"
                >
                    <button
                        onClick={handleRefresh}
                        disabled={refreshing}
                        className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl transition-all disabled:opacity-50"
                    >
                        <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                        Refresh
                    </button>
                </motion.div>
            </div>

            {/* Error Display */}
            {error && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl mb-6"
                >
                    {error}
                </motion.div>
            )}

            {/* Billing Alerts Banner */}
            {billingAlerts.length > 0 && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
                    {billingAlerts.some(a => a.remaining_days <= 7) && (
                        <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 mb-2">
                            <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                            <div className="flex-1 min-w-0">
                                <p className="text-red-400 font-semibold text-sm">Critical: Subscriptions expiring soon</p>
                                <p className="text-red-300/80 text-xs mt-0.5">
                                    {billingAlerts.filter(a => a.remaining_days <= 7).map(a => `${a.service_name} (${a.remaining_days}d)`).join(' · ')}
                                </p>
                            </div>
                            <Link href="/admin/billing" className="text-xs text-red-400 hover:text-red-300 font-medium flex-shrink-0 flex items-center gap-1">
                                Manage <ArrowRight className="w-3 h-3" />
                            </Link>
                        </div>
                    )}
                    {billingAlerts.some(a => a.remaining_days > 7 && a.remaining_days <= 15) && (
                        <div className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl px-4 py-3">
                            <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                            <div className="flex-1 min-w-0">
                                <p className="text-yellow-400 font-semibold text-sm">Warning: Subscriptions expiring within 15 days</p>
                                <p className="text-yellow-300/80 text-xs mt-0.5">
                                    {billingAlerts.filter(a => a.remaining_days > 7 && a.remaining_days <= 15).map(a => `${a.service_name} (${a.remaining_days}d)`).join(' · ')}
                                </p>
                            </div>
                            <Link href="/admin/billing" className="text-xs text-yellow-400 hover:text-yellow-300 font-medium flex-shrink-0 flex items-center gap-1">
                                Manage <ArrowRight className="w-3 h-3" />
                            </Link>
                        </div>
                    )}
                </motion.div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
                <StatCard
                    icon={Users}
                    title="Total Users"
                    value={stats?.totalUsers ?? '-'}
                    trend={stats?.newUsersWeek ? `+${stats.newUsersWeek} this week` : undefined}
                    color="blue"
                    delay={0}
                />
                <StatCard
                    icon={MessageSquare}
                    title="Conversations"
                    value={stats?.totalConversations ?? '-'}
                    color="emerald"
                    delay={0.1}
                />
                <StatCard
                    icon={Activity}
                    title="Total Messages"
                    value={stats?.totalMessages ?? '-'}
                    trend={stats?.messagesToday !== undefined && stats?.messagesYesterday !== undefined
                        ? `${stats.messagesToday >= stats.messagesYesterday ? '+' : ''}${stats.messagesYesterday > 0 
                            ? Math.round(((stats.messagesToday - stats.messagesYesterday) / stats.messagesYesterday) * 100) 
                            : 0}% vs yesterday`
                        : undefined
                    }
                    color="purple"
                    delay={0.2}
                />
                <StatCard
                    icon={Clock}
                    title="Active Users (24h)"
                    value={stats?.activeUsers ?? '-'}
                    trend={stats?.activeUsersToday !== undefined && stats?.activeUsersYesterday !== undefined
                        ? `${stats.activeUsersToday >= stats.activeUsersYesterday ? '+' : ''}${stats.activeUsersYesterday > 0 
                            ? Math.round(((stats.activeUsersToday - stats.activeUsersYesterday) / stats.activeUsersYesterday) * 100) 
                            : 0}% vs yesterday`
                        : 'Real-time'
                    }
                    color="orange"
                    delay={0.3}
                />
            </div>

            {/* Quick Actions */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6 md:mb-8"
            >
                <Link href="/admin/users">
                    <div className="flex items-center gap-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl hover:border-blue-500/40 transition-all cursor-pointer group">
                        <div className="p-3 bg-blue-500/20 rounded-lg group-hover:bg-blue-500/30 transition-all">
                            <UserPlus className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                            <h3 className="text-gray-900 dark:text-white font-medium">Manage Users</h3>
                            <p className="text-gray-600 dark:text-gray-400 text-sm">View and edit user accounts</p>
                        </div>
                    </div>
                </Link>

                <Link href="/admin/conversations">
                    <div className="flex items-center gap-4 p-4 bg-[#00a859]/10 border border-[#00a859]/20 rounded-xl hover:border-[#00a859]/40 transition-all cursor-pointer group">
                        <div className="p-3 bg-[#00a859]/20 rounded-lg group-hover:bg-[#00a859]/30 transition-all">
                            <MessageSquare className="h-5 w-5 text-[#00a859]" />
                        </div>
                        <div>
                            <h3 className="text-gray-900 dark:text-white font-medium">View Conversations</h3>
                            <p className="text-gray-600 dark:text-gray-400 text-sm">Browse all chat sessions</p>
                        </div>
                    </div>
                </Link>

                <Link href="/admin/analytics">
                    <div className="flex items-center gap-4 p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl hover:border-purple-500/40 transition-all cursor-pointer group">
                        <div className="p-3 bg-purple-500/20 rounded-lg group-hover:bg-purple-500/30 transition-all">
                            <Search className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div>
                            <h3 className="text-gray-900 dark:text-white font-medium">Analytics</h3>
                            <p className="text-gray-600 dark:text-gray-400 text-sm">View detailed statistics</p>
                        </div>
                    </div>
                </Link>
            </motion.div>

            {/* AI answer quality (from users' like / dislike) */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="mb-6 md:mb-8 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0a0a0a] p-5 shadow-sm dark:shadow-none"
            >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-gray-900 dark:text-white">AI answer quality</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Based on users&apos; likes and dislikes</p>
                    </div>
                    <Link href="/admin/feedback" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#00a859] hover:underline">
                        Review feedback <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
                    <div>
                        <p className="text-xs text-gray-500">Satisfaction</p>
                        <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{quality?.satisfaction != null ? `${quality.satisfaction}%` : '–'}</p>
                    </div>
                    <div>
                        <p className="flex items-center gap-1 text-xs text-gray-500"><ThumbsUp className="h-3 w-3" /> Liked</p>
                        <p className="mt-1 text-2xl font-bold text-[#00a859]">{quality?.likes ?? '–'}</p>
                    </div>
                    <div>
                        <p className="flex items-center gap-1 text-xs text-gray-500"><ThumbsDown className="h-3 w-3" /> Disliked</p>
                        <p className="mt-1 text-2xl font-bold text-red-400">{quality?.dislikes ?? '–'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Waiting for review</p>
                        <p className="mt-1 text-2xl font-bold text-blue-400">{quality?.pending_review ?? '–'}</p>
                    </div>
                </div>
                {quality && quality.total > 0 && (
                    <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                        <div className="bg-[#00a859]" style={{ width: `${quality.satisfaction ?? 0}%` }} />
                        <div className="bg-red-500/80" style={{ width: `${100 - (quality.satisfaction ?? 0)}%` }} />
                    </div>
                )}
            </motion.div>

            {/* Activity & System Status */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
                <div className="lg:col-span-2">
                    <ActivityFeed activities={activities} loading={loading} />
                </div>
                <div>
                    <SystemStatus status={systemStatus} loading={loading} />
                </div>
            </div>
        </div>
    );
}
