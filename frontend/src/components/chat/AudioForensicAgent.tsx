'use client';

import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Upload, X, AlertTriangle, CheckCircle, Loader2, AlertCircle } from 'lucide-react';

const API_BASE = '/api/ai/agent/audio-forensic';

interface ForensicFinding {
    category: string;
    severity: 'low' | 'medium' | 'high';
    description: string;
}

interface AudioForensicResult {
    request_id: string;
    verdict: 'authentic' | 'suspicious' | 'likely_edited';
    confidence: number;
    duration_seconds: number;
    sample_rate: number;
    channels: number;
    findings: ForensicFinding[];
    summary: string;
    runtime_ms: number;
    disclaimer: string;
}

const SUPPORTED_FORMATS = ['.wav', '.mp3', '.ogg', '.flac', '.m4a', '.aac', '.webm'];

export default function AudioForensicAgent() {
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<AudioForensicResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = (f: File) => {
        const ext = '.' + f.name.split('.').pop()?.toLowerCase();
        if (!SUPPORTED_FORMATS.includes(ext)) {
            setError(`Unsupported format. Supported: ${SUPPORTED_FORMATS.join(', ')}`);
            return;
        }
        if (f.size > 50 * 1024 * 1024) {
            setError('File must be under 50MB.');
            return;
        }
        setFile(f);
        setResult(null);
        setError(null);
    };

    const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (f) handleFile(f);
    };

    const onDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const f = e.dataTransfer.files?.[0];
        if (f) handleFile(f);
    }, []);

    const clear = () => {
        setFile(null);
        setResult(null);
        setError(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const analyze = async () => {
        if (!file) return;
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const form = new FormData();
            form.append('file', file);

            const token = localStorage.getItem('token') || sessionStorage.getItem('token') || '';
            const res = await fetch(`${API_BASE}/v1/analyze`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: form,
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || `Server error ${res.status}`);
            }

            const data = await res.json();
            setResult(data);
        } catch (err: any) {
            setError(err.message || 'Failed to connect to Audio Forensic Agent.');
        } finally {
            setLoading(false);
        }
    };

    const severityColor = (s: string) => {
        if (s === 'high') return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20';
        if (s === 'medium') return 'text-yellow-700 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-500/10 border-yellow-200 dark:border-yellow-500/20';
        return 'text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/20';
    };

    const verdictConfig = result ? {
        likely_edited: { label: 'Audio Likely Edited', color: 'red', icon: <AlertTriangle className="w-6 h-6 text-red-500" /> },
        suspicious: { label: 'Suspicious Anomalies Detected', color: 'yellow', icon: <AlertCircle className="w-6 h-6 text-yellow-500" /> },
        authentic: { label: 'Audio Appears Authentic', color: 'green', icon: <CheckCircle className="w-6 h-6 text-green-500" /> },
    }[result.verdict] : null;

    return (
        <div className="flex flex-col h-full bg-[#f9f9f9] dark:bg-[#171717] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-[#f9f9f9] dark:bg-[#171717] border-b border-[#e5e5e5] dark:border-[#2f2f2f] px-6 py-4">
                <div className="max-w-2xl mx-auto flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#8b5cf6]/10 flex items-center justify-center">
                        <Mic className="w-5 h-5 text-[#8b5cf6]" />
                    </div>
                    <div>
                        <h1 className="text-base font-semibold text-[#0d0d0d] dark:text-[#ececec]">Audio Forensic Agent</h1>
                        <p className="text-xs text-[#666666] dark:text-[#8e8e8e]">Upload an audio file to analyze it for forensic indicators</p>
                    </div>
                </div>
            </div>

            {/* Body */}
            <div className="flex-1 px-6 py-8">
                <div className="max-w-2xl mx-auto space-y-6">

                    {/* Drop Zone */}
                    {!file ? (
                        <div
                            onDrop={onDrop}
                            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                            onDragLeave={() => setIsDragging(false)}
                            onClick={() => fileInputRef.current?.click()}
                            className={`relative border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-200 ${isDragging
                                ? 'border-[#8b5cf6] bg-[#8b5cf6]/5'
                                : 'border-[#d9d9d9] dark:border-[#424242] hover:border-[#8b5cf6] hover:bg-[#8b5cf6]/5 dark:hover:border-[#8b5cf6]'
                            }`}
                        >
                            <div className="w-16 h-16 rounded-2xl bg-[#8b5cf6]/10 flex items-center justify-center">
                                <Mic className="w-8 h-8 text-[#8b5cf6]" />
                            </div>
                            <div className="text-center">
                                <p className="text-sm font-medium text-[#0d0d0d] dark:text-[#ececec]">Drop an audio file here or click to upload</p>
                                <p className="text-xs text-[#666666] dark:text-[#8e8e8e] mt-1">WAV, MP3, OGG, FLAC, M4A, AAC — up to 50MB</p>
                            </div>
                            <div className="flex items-center gap-2 px-4 py-2 bg-[#8b5cf6] text-white rounded-lg text-sm font-medium hover:bg-[#7c3aed] transition-colors">
                                <Upload className="w-4 h-4" />
                                Choose Audio File
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".wav,.mp3,.ogg,.flac,.m4a,.aac,.webm,audio/*"
                                className="hidden"
                                onChange={onFileChange}
                            />
                        </div>
                    ) : (
                        /* File Preview */
                        <div className="relative rounded-2xl border border-[#e5e5e5] dark:border-[#2f2f2f] bg-white dark:bg-[#1f1f1f] p-5 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-[#8b5cf6]/10 flex items-center justify-center flex-shrink-0">
                                <Mic className="w-6 h-6 text-[#8b5cf6]" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-[#0d0d0d] dark:text-[#ececec] truncate">{file.name}</p>
                                <p className="text-xs text-[#666666] dark:text-[#8e8e8e] mt-0.5">{(file.size / 1024).toFixed(0)} KB</p>
                            </div>
                            <button
                                onClick={clear}
                                className="w-8 h-8 rounded-full bg-[#f9f9f9] dark:bg-[#2f2f2f] hover:bg-[#ececec] dark:hover:bg-[#424242] flex items-center justify-center transition-colors"
                            >
                                <X className="w-4 h-4 text-[#666666] dark:text-[#8e8e8e]" />
                            </button>
                        </div>
                    )}

                    {/* Analyze Button */}
                    {file && (
                        <button
                            onClick={analyze}
                            disabled={loading}
                            className="w-full py-3 bg-[#8b5cf6] hover:bg-[#7c3aed] disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    <Mic className="w-4 h-4" />
                                    Analyze Audio
                                </>
                            )}
                        </button>
                    )}

                    {/* Error */}
                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="flex items-start gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20"
                            >
                                <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Result */}
                    <AnimatePresence>
                        {result && verdictConfig && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="space-y-4"
                            >
                                {/* Verdict Card */}
                                <div className={`p-5 rounded-2xl border-2 ${
                                    result.verdict === 'likely_edited'
                                        ? 'border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10'
                                        : result.verdict === 'suspicious'
                                        ? 'border-yellow-300 dark:border-yellow-500/40 bg-yellow-50 dark:bg-yellow-500/10'
                                        : 'border-green-300 dark:border-green-500/40 bg-green-50 dark:bg-green-500/10'
                                }`}>
                                    <div className="flex items-center gap-3">
                                        {verdictConfig.icon}
                                        <div>
                                            <p className={`text-lg font-bold ${
                                                result.verdict === 'likely_edited' ? 'text-red-700 dark:text-red-400'
                                                : result.verdict === 'suspicious' ? 'text-yellow-700 dark:text-yellow-400'
                                                : 'text-green-700 dark:text-green-400'
                                            }`}>
                                                {verdictConfig.label}
                                            </p>
                                            <p className="text-sm text-[#666666] dark:text-[#8e8e8e] mt-0.5">{result.summary}</p>
                                        </div>
                                    </div>

                                    {/* Confidence Bar */}
                                    <div className="mt-4">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-xs text-[#666666] dark:text-[#8e8e8e]">Confidence</span>
                                            <span className="text-sm font-semibold text-[#0d0d0d] dark:text-[#ececec]">
                                                {Math.round(result.confidence * 100)}%
                                            </span>
                                        </div>
                                        <div className="w-full h-2 rounded-full bg-[#e5e5e5] dark:bg-[#2f2f2f] overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${Math.round(result.confidence * 100)}%` }}
                                                transition={{ duration: 0.6, ease: 'easeOut' }}
                                                className={`h-full rounded-full ${
                                                    result.verdict === 'likely_edited' ? 'bg-red-500'
                                                    : result.verdict === 'suspicious' ? 'bg-yellow-500'
                                                    : 'bg-green-500'
                                                }`}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Audio Info */}
                                <div className="grid grid-cols-3 gap-3">
                                    {[
                                        { label: 'Duration', value: `${result.duration_seconds.toFixed(1)}s` },
                                        { label: 'Sample Rate', value: `${(result.sample_rate / 1000).toFixed(1)} kHz` },
                                        { label: 'Channels', value: result.channels === 1 ? 'Mono' : 'Stereo' },
                                    ].map(({ label, value }) => (
                                        <div key={label} className="p-3 rounded-xl bg-white dark:bg-[#1f1f1f] border border-[#e5e5e5] dark:border-[#2f2f2f] text-center">
                                            <p className="text-xs text-[#666666] dark:text-[#8e8e8e]">{label}</p>
                                            <p className="text-sm font-semibold text-[#0d0d0d] dark:text-[#ececec] mt-0.5">{value}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* Findings */}
                                {result.findings.length > 0 && (
                                    <div className="space-y-2">
                                        <h3 className="text-sm font-semibold text-[#0d0d0d] dark:text-[#ececec]">Forensic Findings</h3>
                                        {result.findings.map((f, i) => (
                                            <div key={i} className={`p-4 rounded-xl border ${severityColor(f.severity)}`}>
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-xs font-semibold uppercase tracking-wide">{f.category}</span>
                                                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize border ${severityColor(f.severity)}`}>{f.severity}</span>
                                                </div>
                                                <p className="text-xs leading-relaxed opacity-90">{f.description}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Disclaimer */}
                                {result.disclaimer && (
                                    <p className="text-xs text-[#8e8e8e] text-center leading-relaxed px-2">{result.disclaimer}</p>
                                )}

                                {/* Analyze Another */}
                                <button
                                    onClick={clear}
                                    className="w-full py-2.5 border border-[#e5e5e5] dark:border-[#424242] rounded-xl text-sm text-[#666666] dark:text-[#8e8e8e] hover:bg-[#ececec] dark:hover:bg-[#2f2f2f] transition-colors"
                                >
                                    Analyze Another File
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
