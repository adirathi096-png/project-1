import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  History,
  MessageSquarePlus,
  Receipt,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { AICenterPanel } from '@/components/ai/AICenterPanel';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { formatDateTime, formatINR } from '@/utils/format';

export const AIAssistantPage: React.FC = () => {
  const navigate = useNavigate();
  const { chatThreads, createChatThread, kpis, analytics, auditLogs } = useDukaan();
  const [activeThreadId, setActiveThreadId] = useState(chatThreads[0]?.id);
  const [threadSearch, setThreadSearch] = useState('');

  const filteredThreads = chatThreads.filter(
    (t) =>
      t.title.toLowerCase().includes(threadSearch.toLowerCase()) ||
      t.preview.toLowerCase().includes(threadSearch.toLowerCase())
  );

  const highRiskCount = analytics.stockPredictions.filter((p) => p.riskLevel === 'high').length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink-primary flex items-center gap-2 flex-wrap">
            AI Business Assistant
            <Badge variant="success">Hindi / Hinglish / English</Badge>
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary">
            Context-aware assistant with intent recognition, stock predictions, profit Q&A, and confirmation-guarded actions.
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            const created = createChatThread();
            setActiveThreadId(created.id);
          }}
          icon={<MessageSquarePlus className="h-4 w-4" />}
        >
          New Chat
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch min-h-[640px]">
        {/* Left: Conversation History */}
        <Card padding="sm" className="lg:col-span-3 flex flex-col space-y-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-secondary" />
            <input
              value={threadSearch}
              onChange={(e) => setThreadSearch(e.target.value)}
              placeholder="Search conversations..."
              className="w-full h-9 rounded-control border border-line bg-surface-main pl-8 pr-3 text-xs text-ink-primary focus:outline-none focus:border-brand"
            />
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto max-h-[520px]">
            <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Conversation History
            </p>
            {filteredThreads.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveThreadId(t.id)}
                className={`w-full text-left rounded-control p-2.5 transition-colors border ${
                  activeThreadId === t.id
                    ? 'border-brand/40 bg-brand-light/50'
                    : 'border-transparent hover:bg-surface-secondary'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-ink-primary truncate">{t.title}</p>
                  <span className="text-[10px] text-ink-secondary shrink-0">{t.updatedAt}</span>
                </div>
                <p className="text-[11px] text-ink-secondary truncate mt-0.5">{t.preview}</p>
              </button>
            ))}
          </div>
        </Card>

        {/* Center: Active Chat Workspace */}
        <div className="lg:col-span-6 h-[640px]">
          <AICenterPanel threadId={activeThreadId} />
        </div>

        {/* Right: Business Context & Audit Trail */}
        <Card padding="sm" className="lg:col-span-3 space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
              Live Store Context (Demo)
            </p>
            <div className="space-y-2">
              <div className="rounded-xl border border-line bg-surface-secondary/50 p-2.5 flex items-center justify-between">
                <span className="text-xs text-ink-secondary flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5 text-brand" /> Revenue / Net
                </span>
                <span className="text-xs font-bold text-ink-primary">
                  {formatINR(kpis.totalRevenue)} / {formatINR(kpis.netProfit)}
                </span>
              </div>
              <div className="rounded-xl border border-line bg-surface-secondary/50 p-2.5 flex items-center justify-between">
                <span className="text-xs text-ink-secondary flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500" /> High Stock Risk
                </span>
                <span className="text-xs font-bold text-amber-600">{highRiskCount} SKUs</span>
              </div>
              <div className="rounded-xl border border-line bg-surface-secondary/50 p-2.5 flex items-center justify-between">
                <span className="text-xs text-ink-secondary flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5 text-brand" /> Health Score
                </span>
                <span className="text-xs font-bold text-brand">{analytics.healthScore.overallScore}/100</span>
              </div>
              <div className="rounded-xl border border-line bg-surface-secondary/50 p-2.5 flex items-center justify-between">
                <span className="text-xs text-ink-secondary flex items-center gap-1.5">
                  <Receipt className="h-3.5 w-3.5 text-brand" /> Pending Udhaar
                </span>
                <span className="text-xs font-bold text-ink-primary">{formatINR(kpis.pendingReceivables)}</span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-line space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary flex items-center gap-1.5">
              <History className="h-3.5 w-3.5" /> Recent AI Audit Log
            </p>
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {auditLogs.slice(0, 4).map((log) => (
                <div key={log.id} className="rounded-lg border border-line bg-surface-main px-2.5 py-2 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink-primary">{log.action}</span>
                    <Badge variant={log.status === 'Rejected' ? 'error' : log.status === 'Cancelled' ? 'neutral' : 'success'} className="text-[9px] px-1.5 py-0">
                      {log.status}
                    </Badge>
                  </div>
                  <p className="text-ink-secondary truncate mt-0.5">{log.details}</p>
                  <p className="text-[10px] text-ink-secondary">{formatDateTime(log.timestamp)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-line space-y-2">
            <Button variant="outline" size="xs" className="w-full justify-start" onClick={() => navigate('/app/forecasting')}>
              Smart Stock Prediction Engine
            </Button>
            <Button variant="outline" size="xs" className="w-full justify-start" onClick={() => navigate('/app/marketing')}>
              <Sparkles className="h-3.5 w-3.5 text-brand" /> Open Marketing Studio
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};
