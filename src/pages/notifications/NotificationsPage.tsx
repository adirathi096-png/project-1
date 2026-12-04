import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Sparkles, Trash2 } from 'lucide-react';
import { Badge, Button, Card, EmptyState, PageHeader } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { NotificationType } from '@/types';

const TYPE_LABELS: Record<NotificationType | 'all', string> = {
  all: 'All',
  low_stock: 'Low Stock',
  new_sale: 'New Sales',
  pending_payment: 'Pending Payments',
  supplier: 'Suppliers',
  ai_insight: 'AI Insights',
  system: 'System',
};

export const NotificationsPage: React.FC = () => {
  const { notifications, analytics, markNotificationRead, markAllNotificationsRead, clearNotifications } = useDukaan();
  const { showToast } = useToast();
  const [filter, setFilter] = useState<NotificationType | 'all'>('all');

  // Merge deduplicated live intelligent alerts with stored notifications
  const combined = useMemo(() => {
    const seenIds = new Set<string>();
    const list = [...analytics.intelligentAlerts, ...notifications].filter((item) => {
      if (seenIds.has(item.id)) return false;
      seenIds.add(item.id);
      return true;
    });
    return list;
  }, [analytics.intelligentAlerts, notifications]);

  const filtered = combined.filter((n) => filter === 'all' || n.type === filter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Notification & Alert Engine"
        subtitle="Intelligent deduplicated alerts for predicted stock-outs, expense spikes, pending Udhaar, and sales."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                markAllNotificationsRead();
                showToast('Stored notifications marked as read', { type: 'success' });
              }}
              icon={<CheckCheck className="h-3.5 w-3.5" />}
            >
              Mark All Read
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                clearNotifications();
                showToast('Stored notifications cleared (Live engine alerts remain active)', { type: 'info' });
              }}
              icon={<Trash2 className="h-3.5 w-3.5" />}
            >
              Clear History
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(TYPE_LABELS) as (NotificationType | 'all')[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilter(t)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
              filter === t
                ? 'border-brand bg-brand text-white'
                : 'border-line bg-surface-card text-ink-secondary hover:text-ink-primary'
            }`}
          >
            {TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="You’re all caught up"
          description="No alerts in this category right now."
        />
      ) : (
        <Card padding="none" className="divide-y divide-line">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                !n.read ? 'bg-brand-light/20' : ''
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  {!n.read && <span className="h-2 w-2 rounded-full bg-brand shrink-0" />}
                  <p className="text-sm font-semibold text-ink-primary">{n.title}</p>
                  {n.severity && (
                    <Badge variant={n.severity === 'critical' ? 'error' : n.severity === 'warning' ? 'warning' : 'info'}>
                      {n.severity.toUpperCase()}
                    </Badge>
                  )}
                  <Badge variant="neutral">{TYPE_LABELS[n.type]}</Badge>
                </div>
                <p className="text-xs text-ink-secondary">{n.message}</p>
                {n.supportingData && (
                  <p className="text-[11px] text-ink-secondary flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-brand" /> {n.supportingData}
                    {n.recommendedAction ? ` • Action: ${n.recommendedAction}` : ''}
                  </p>
                )}
                <p className="text-[11px] text-ink-secondary">{n.timestamp}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {n.link && (
                  <Link to={n.link}>
                    <Button variant="outline" size="xs">
                      Open
                    </Button>
                  </Link>
                )}
                {!n.read && !n.id.startsWith('ai-alert-') && (
                  <Button variant="ghost" size="xs" onClick={() => markNotificationRead(n.id)}>
                    Mark read
                  </Button>
                )}
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
};
