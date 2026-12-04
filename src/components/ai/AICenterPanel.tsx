import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  Check,
  Copy,
  GitFork,
  MessageSquare,
  Mic,
  MicOff,
  PackageCheck,
  Paperclip,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BranchingReasoningChatInput,
  BranchingReasoningStatus,
  ReasoningBranch,
} from '@/components/ui/branching-reasoning-chat-input';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { useSpeechAssistant } from '@/hooks/useSpeechAssistant';
import { executeAIQuery } from '@/services/aiService';
import { AIActionPreview, ChatMessage } from '@/types';
import { Badge, Button } from '@/components/ui/Primitives';
import { cn, formatINR } from '@/utils/format';

interface AICenterPanelProps {
  threadId?: string;
  compact?: boolean;
  onExpandFull?: () => void;
}

const SUGGESTED_PROMPTS = [
  'Aaj meri total sale kitni hui?',
  'Next week kaunsa product khatam ho sakta hai?',
  '₹5000 ke andar restocking suggest karo.',
  'Mere profit mein kitna improvement hua?',
  'Kaunsa product sabse zyada bik raha hai?',
  'Customers ke liye ek promotional message banao.',
];

export const AICenterPanel: React.FC<AICenterPanelProps> = ({
  threadId,
  compact = false,
  onExpandFull,
}) => {
  const {
    products,
    orders,
    customers,
    suppliers,
    expenses,
    shop,
    kpis,
    analytics,
    aiPrefs,
    chatThreads,
    addChatMessage,
    clearChatThread,
    confirmAIAction,
    cancelAIAction,
  } = useDukaan();
  const { showToast } = useToast();
  const speech = useSpeechAssistant();

  const activeThread = chatThreads.find((t) => t.id === threadId);
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-1',
      sender: 'ai',
      timestamp: 'Online',
      providerLabel: 'Deterministic Business Engine',
      text: 'Namaste! Main aapka DukaanOS AI Assistant hoon. Apni dukaan ke products, sales, stock predictions, profit aur marketing ke baare mein Hindi, Hinglish ya English mein poochhein.',
      followUps: ['Aaj meri total sale kitni hui?', 'Next week kaunsa product khatam ho sakta hai?'],
    },
  ]);
  const [localLastProdId, setLocalLastProdId] = useState<string | undefined>(undefined);

  const messages = threadId && activeThread ? activeThread.messages : localMessages;
  const lastProductId = threadId && activeThread ? activeThread.lastProductId : localLastProdId;

  const [input, setInput] = useState('');
  const [chatViewMode, setChatViewMode] = useState<'reasoning' | 'classic'>('reasoning');
  const [reasoningState, setReasoningState] = useState<{
    status: BranchingReasoningStatus;
    prompt: string;
    branches: ReasoningBranch[];
    answer: string;
    latestMessage?: ChatMessage;
  }>({
    status: 'idle',
    prompt: '',
    branches: [],
    answer: '',
  });
  const reasoningTimersRef = useRef<number[]>([]);
  const [voiceLang, setVoiceLang] = useState<'hi-IN' | 'en-IN'>('hi-IN');
  const [voiceDraftOpen, setVoiceDraftOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [streamedChars, setStreamedChars] = useState(0);
  const [attachedFile, setAttachedFile] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      reasoningTimersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // Sync Web Speech live transcript into editable draft input
  useEffect(() => {
    if (speech.transcript) {
      setInput(speech.transcript);
      setVoiceDraftOpen(true);
    }
  }, [speech.transcript]);

  // Smooth streaming effect for newest AI message
  useEffect(() => {
    if (!streamingMsgId) return;
    const msg = messages.find((m) => m.id === streamingMsgId);
    if (!msg) {
      setStreamingMsgId(null);
      return;
    }
    if (streamedChars >= msg.text.length) {
      setStreamingMsgId(null);
      return;
    }
    const timer = setTimeout(() => {
      setStreamedChars((c) => Math.min(msg.text.length, c + 16));
    }, 18);
    return () => clearTimeout(timer);
  }, [streamingMsgId, streamedChars, messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, isTyping, streamedChars]);

  const pushMessage = (msg: ChatMessage, newLastProdId?: string) => {
    if (threadId && activeThread) {
      addChatMessage(activeThread.id, msg, newLastProdId);
    } else {
      setLocalMessages((prev) => [...prev, msg]);
      if (newLastProdId) setLocalLastProdId(newLastProdId);
    }
  };

  const clearReasoningTimers = () => {
    reasoningTimersRef.current.forEach((t) => window.clearTimeout(t));
    reasoningTimersRef.current = [];
  };

  const stopReasoning = () => {
    clearReasoningTimers();
    setReasoningState((prev) => ({
      ...prev,
      status: 'done',
      answer: prev.answer || 'Stopped before completing the response.',
    }));
  };

  const runQuery = async (queryText: string) => {
    const clean = queryText.trim();
    if (!clean && !attachedFile) return;
    const finalPrompt = attachedFile ? `${clean || 'Analyze attachment'} [File: ${attachedFile}]` : clean;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: finalPrompt,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };

    pushMessage(userMsg);
    setInput('');
    setAttachedFile(null);
    setVoiceDraftOpen(false);
    clearReasoningTimers();

    const baseBranches: ReasoningBranch[] = [
      { id: 'intent', title: 'Intent & Hinglish Parser', note: 'Detecting language, SKUs & constraints.', score: 42 },
      { id: 'engine', title: 'Store Analytics Engine', note: 'Computing sales, stock velocity & margins.', score: 56 },
      { id: 'verify', title: 'Safety & Action Guard', note: 'Validating stock rules & preview schema.', score: 48 },
    ];

    setReasoningState({
      status: 'branching',
      prompt: finalPrompt,
      branches: baseBranches,
      answer: '',
      latestMessage: undefined,
    });
    setIsTyping(true);

    // Execute real business intelligence query
    const [result] = await Promise.all([
      executeAIQuery(finalPrompt, {
        products,
        orders,
        customers,
        suppliers,
        expenses,
        shop,
        aiPrefs,
        totalRevenue: kpis.totalRevenue,
        totalOrders: kpis.totalOrders,
        netProfit: kpis.netProfit,
        inventoryHealth: kpis.inventoryHealth,
        lastProductId,
        healthScore: analytics.healthScore,
      }),
      new Promise((r) => setTimeout(r, 320)),
    ]);

    setIsTyping(false);
    setStreamedChars(0);
    setStreamingMsgId(result.message.id);
    pushMessage(result.message, result.lastProductId);

    const chosenId = result.message.actionPreview
      ? 'verify'
      : result.message.dataTable || result.message.metrics
      ? 'engine'
      : 'intent';
    const scoredBranches: ReasoningBranch[] = [
      { id: 'intent', title: 'Intent & Hinglish Parser', note: 'Detecting language, SKUs & constraints.', score: chosenId === 'intent' ? 92 : 76, chosen: chosenId === 'intent' },
      { id: 'engine', title: 'Store Analytics Engine', note: 'Computing sales, stock velocity & margins.', score: chosenId === 'engine' ? 95 : 83, chosen: chosenId === 'engine' },
      { id: 'verify', title: 'Safety & Action Guard', note: 'Validating stock rules & preview schema.', score: chosenId === 'verify' ? 97 : 79, chosen: chosenId === 'verify' },
    ];

    setReasoningState((prev) => ({
      ...prev,
      status: 'choosing',
      branches: scoredBranches,
      latestMessage: result.message,
    }));

    const answerText = result.message.text;
    const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setReasoningState((prev) => ({
        ...prev,
        status: 'done',
        answer: answerText,
        latestMessage: result.message,
      }));
      return;
    }

    const totalSteps = 10;
    for (let step = 1; step <= totalSteps; step += 1) {
      const t = window.setTimeout(() => {
        setReasoningState((prev) => ({
          ...prev,
          status: step === totalSteps ? 'done' : 'answering',
          answer: answerText.slice(0, Math.ceil((answerText.length * step) / totalSteps)),
        }));
      }, 260 + step * 35);
      reasoningTimersRef.current.push(t);
    }
  };

  const handleRegenerate = () => {
    const lastUser = [...messages].reverse().find((m) => m.sender === 'user');
    if (!lastUser) return;
    runQuery(lastUser.text);
  };

  const handleClear = () => {
    clearReasoningTimers();
    setReasoningState({ status: 'idle', prompt: '', branches: [], answer: '' });
    if (threadId && activeThread) {
      clearChatThread(activeThread.id);
    } else {
      setLocalMessages([
        {
          id: `welcome-${Date.now()}`,
          sender: 'ai',
          timestamp: 'Now',
          providerLabel: 'Demo Mode • Deterministic Business Engine',
          text: 'Conversation cleared. Ask any question about sales, inventory predictions, profits, or marketing!',
        },
      ]);
    }
    showToast('Conversation cleared', { type: 'info' });
  };

  const handleVoiceToggle = () => {
    if (speech.isListening) {
      speech.stopListening();
      return;
    }
    const started = speech.startListening(voiceLang);
    if (!started) {
      // Graceful fallback when browser SpeechRecognition is unavailable
      setVoiceDraftOpen(true);
      setInput('Aaj meri total sale kitni hui?');
      showToast('Web Speech API unavailable — demo transcript ready to edit', { type: 'info' });
    } else {
      setVoiceDraftOpen(true);
    }
  };

  const handleConfirmPreview = (preview: AIActionPreview) => {
    const res = confirmAIAction(threadId && activeThread ? activeThread.id : null, preview);
    const updatedPreview: AIActionPreview = {
      ...preview,
      status: res.ok ? 'confirmed' : 'failed',
      errorMessage: res.error,
    };
    setReasoningState((prev) =>
      prev.latestMessage?.actionPreview?.id === preview.id
        ? { ...prev, latestMessage: { ...prev.latestMessage, actionPreview: updatedPreview } }
        : prev
    );
    if (!threadId || !activeThread) {
      setLocalMessages((prev) =>
        prev.map((m) => (m.actionPreview?.id === preview.id ? { ...m, actionPreview: updatedPreview } : m))
      );
    }
    if (res.ok) {
      showToast('Action confirmed & executed', {
        type: 'success',
        description: `${preview.title} updated live shop data.`,
      });
    } else {
      showToast('Action failed validation', {
        type: 'error',
        description: res.error || 'Unable to execute action.',
      });
    }
  };

  const handleCancelPreview = (previewId: string) => {
    cancelAIAction(threadId && activeThread ? activeThread.id : null, previewId);
    setReasoningState((prev) =>
      prev.latestMessage?.actionPreview?.id === previewId && prev.latestMessage.actionPreview
        ? {
            ...prev,
            latestMessage: {
              ...prev.latestMessage,
              actionPreview: { ...prev.latestMessage.actionPreview, status: 'cancelled' },
            },
          }
        : prev
    );
    if (!threadId || !activeThread) {
      setLocalMessages((prev) =>
        prev.map((m) =>
          m.actionPreview?.id === previewId
            ? { ...m, actionPreview: { ...m.actionPreview, status: 'cancelled' } }
            : m
        )
      );
    }
    showToast('Action cancelled — no records changed', { type: 'info' });
  };

  return (
    <div
      className={cn(
        'flex flex-col rounded-card border border-line bg-surface-card shadow-card overflow-hidden',
        compact ? 'h-[480px] sm:h-[580px]' : 'h-[calc(100vh-190px)] min-h-[480px] sm:min-h-[600px]'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-line bg-surface-secondary/60 px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative h-9 w-9 rounded-xl bg-brand text-white flex items-center justify-center shrink-0 shadow-subtle">
            <Bot className="h-5 w-5" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-surface-card" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-semibold text-ink-primary truncate">DukaanOS AI Assistant</h2>
              <Badge variant={aiPrefs.providerMode === 'proxy' ? 'info' : 'success'} className="text-[10px] px-2 py-0">
                {aiPrefs.providerMode === 'proxy' ? 'Proxy Configured' : 'Demo Mode'}
              </Badge>
            </div>
            <p className="text-[11px] text-ink-secondary truncate">
              Hindi / Hinglish / English • Confirmation-guarded actions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden sm:inline-flex rounded-lg border border-line bg-surface-main p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setChatViewMode('reasoning')}
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors',
                chatViewMode === 'reasoning' ? 'bg-brand text-white' : 'text-ink-secondary hover:text-ink-primary'
              )}
            >
              <GitFork className="h-3 w-3" /> Reasoning
            </button>
            <button
              type="button"
              onClick={() => setChatViewMode('classic')}
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors',
                chatViewMode === 'classic' ? 'bg-brand text-white' : 'text-ink-secondary hover:text-ink-primary'
              )}
            >
              <MessageSquare className="h-3 w-3" /> Thread
            </button>
          </div>
          <button
            type="button"
            onClick={handleVoiceToggle}
            title={speech.speechSupported ? 'Voice input (Web Speech API)' : 'Voice transcript fallback'}
            aria-label="Voice input"
            className={cn(
              'h-8 w-8 rounded-lg border flex items-center justify-center',
              speech.isListening
                ? 'border-red-500 bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400'
                : 'border-line bg-surface-card text-ink-secondary hover:text-ink-primary'
            )}
          >
            {speech.isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleRegenerate}
            title="Regenerate last response"
            aria-label="Regenerate last response"
            className="h-8 w-8 rounded-lg border border-line bg-surface-card text-ink-secondary hover:text-ink-primary flex items-center justify-center"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            title="Clear conversation"
            aria-label="Clear conversation"
            className="h-8 w-8 rounded-lg border border-line bg-surface-card text-ink-secondary hover:text-red-600 flex items-center justify-center"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          {onExpandFull && (
            <Button variant="outline" size="xs" onClick={onExpandFull} icon={<Sparkles className="h-3.5 w-3.5" />} title="Full Workspace">
              <span className="hidden sm:inline">Full Workspace</span>
            </Button>
          )}
        </div>
      </div>

      {chatViewMode === 'reasoning' ? (
        <div className="flex-1 min-h-0 flex flex-col p-3 bg-surface-main/50 gap-2">
          <div className="flex-1 min-h-0">
            <BranchingReasoningChatInput
              status={reasoningState.status}
              prompt={reasoningState.prompt}
              branches={reasoningState.branches}
              answer={reasoningState.answer}
              value={input}
              onValueChange={setInput}
              onSubmit={runQuery}
              onStop={stopReasoning}
              placeholder="Ask in Hindi, Hinglish, or English (e.g. Aaj kitni sale hui?)"
              className="rounded-2xl border-line shadow-subtle"
              extraContent={
                reasoningState.status === 'done' && reasoningState.latestMessage ? (
                  <div className="space-y-2.5 pt-1">
                    {reasoningState.latestMessage.metrics && reasoningState.latestMessage.metrics.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {reasoningState.latestMessage.metrics.map((m) => (
                          <div key={m.label} className="rounded-xl border border-line bg-surface-secondary/60 px-3 py-2">
                            <p className="text-[11px] text-ink-secondary truncate">{m.label}</p>
                            <p className="text-sm font-bold text-ink-primary mt-0.5">{m.value}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    {reasoningState.latestMessage.dataTable && (
                      <div className="overflow-x-auto rounded-xl border border-line bg-surface-main">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-line bg-surface-secondary/60 text-ink-secondary">
                            <tr>
                              {reasoningState.latestMessage.dataTable.headers.map((h) => (
                                <th key={h} className="px-3 py-2 font-semibold">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-line">
                            {reasoningState.latestMessage.dataTable.rows.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className="px-3 py-2 text-ink-primary">{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    {reasoningState.latestMessage.actionPreview && (
                      <div className="rounded-xl border border-brand/30 bg-brand-light/40 p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-ink-primary flex items-center gap-1.5">
                            <PackageCheck className="h-4 w-4 text-brand" />
                            {reasoningState.latestMessage.actionPreview.title}
                          </span>
                          <Badge
                            variant={
                              reasoningState.latestMessage.actionPreview.status === 'confirmed'
                                ? 'success'
                                : reasoningState.latestMessage.actionPreview.status === 'failed'
                                ? 'error'
                                : reasoningState.latestMessage.actionPreview.status === 'cancelled'
                                ? 'neutral'
                                : 'warning'
                            }
                          >
                            {reasoningState.latestMessage.actionPreview.status === 'pending'
                              ? 'Awaiting Confirmation'
                              : reasoningState.latestMessage.actionPreview.status === 'confirmed'
                              ? 'Executed'
                              : reasoningState.latestMessage.actionPreview.status === 'failed'
                              ? 'Failed'
                              : 'Cancelled'}
                          </Badge>
                        </div>
                        <p className="text-xs text-ink-primary font-medium">{reasoningState.latestMessage.actionPreview.summary}</p>
                        {reasoningState.latestMessage.actionPreview.status === 'pending' && (
                          <div className="flex items-center gap-2">
                            <Button
                              size="xs"
                              variant="primary"
                              onClick={() => handleConfirmPreview(reasoningState.latestMessage!.actionPreview!)}
                              icon={<Check className="h-3.5 w-3.5" />}
                            >
                              Confirm Action
                            </Button>
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() => handleCancelPreview(reasoningState.latestMessage!.actionPreview!.id)}
                              icon={<X className="h-3.5 w-3.5" />}
                            >
                              Cancel
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-secondary">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(reasoningState.latestMessage!.text);
                          showToast('Response copied', { type: 'success' });
                        }}
                        className="inline-flex items-center gap-1 hover:text-ink-primary"
                      >
                        <Copy className="h-3 w-3" /> Copy
                      </button>
                      {speech.ttsSupported && (
                        <button
                          type="button"
                          onClick={() =>
                            speech.isSpeaking
                              ? speech.stopSpeaking()
                              : speech.speakText(
                                  reasoningState.latestMessage!.text,
                                  /[\u0900-\u097F]/.test(reasoningState.latestMessage!.text) ? 'hi-IN' : 'en-IN'
                                )
                          }
                          className="inline-flex items-center gap-1 hover:text-ink-primary"
                        >
                          {speech.isSpeaking ? <VolumeX className="h-3 w-3 text-brand" /> : <Volume2 className="h-3 w-3" />}
                          {speech.isSpeaking ? 'Stop Audio' : 'Read Aloud'}
                        </button>
                      )}
                      {reasoningState.latestMessage.followUps?.map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => runQuery(f)}
                          className="rounded-full border border-brand/30 bg-brand-light/40 px-2.5 py-0.5 text-[11px] font-medium text-brand hover:bg-brand-light"
                        >
                          ↳ {f}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : undefined
              }
            />
          </div>

          <div className="overflow-x-auto pt-1">
            <div className="flex items-center gap-1.5 w-max">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => runQuery(prompt)}
                  className="rounded-full border border-line bg-surface-card px-2.5 py-1 text-[11px] font-medium text-ink-primary hover:border-brand hover:text-brand transition-colors whitespace-nowrap"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-surface-main/50">
        {messages.map((msg) => {
          const displayText =
            msg.id === streamingMsgId ? msg.text.slice(0, streamedChars) : msg.text;
          return (
            <div
              key={msg.id}
              className={cn('flex gap-2.5', msg.sender === 'user' ? 'justify-end' : 'justify-start')}
            >
              {msg.sender === 'ai' && (
                <div className="h-7 w-7 rounded-lg bg-brand-light text-brand flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
              )}

              <div
                className={cn(
                  'max-w-[88%] sm:max-w-[80%] space-y-2',
                  msg.sender === 'user' && 'items-end flex flex-col'
                )}
              >
                <div
                  className={cn(
                    'rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line',
                    msg.sender === 'user'
                      ? 'bg-brand text-white rounded-br-sm'
                      : msg.isError
                      ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 rounded-bl-sm'
                      : 'bg-surface-secondary text-ink-primary border border-line rounded-bl-sm'
                  )}
                >
                  <p>{displayText}</p>
                </div>

                {msg.metrics && msg.metrics.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 w-full">
                    {msg.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="rounded-xl border border-line bg-surface-card px-3 py-2 shadow-subtle"
                      >
                        <p className="text-[11px] text-ink-secondary truncate">{m.label}</p>
                        <p className="text-sm font-bold text-ink-primary mt-0.5">{m.value}</p>
                      </div>
                    ))}
                  </div>
                )}

                {msg.dataTable && (
                  <div className="w-full overflow-x-auto rounded-xl border border-line bg-surface-card">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-line bg-surface-secondary/60 text-ink-secondary">
                        <tr>
                          {msg.dataTable.headers.map((h) => (
                            <th key={h} className="px-3 py-2 font-semibold">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {msg.dataTable.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="px-3 py-2 text-ink-primary">{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {msg.actionPreview && (
                  <div className="w-full rounded-xl border border-brand/30 bg-brand-light/40 dark:bg-brand-light/30 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <PackageCheck className="h-4 w-4 text-brand" />
                        <span className="text-xs font-semibold text-ink-primary">
                          {msg.actionPreview.title}
                        </span>
                      </div>
                      <Badge
                        variant={
                          msg.actionPreview.status === 'confirmed'
                            ? 'success'
                            : msg.actionPreview.status === 'failed'
                            ? 'error'
                            : msg.actionPreview.status === 'cancelled'
                            ? 'neutral'
                            : 'warning'
                        }
                      >
                        {msg.actionPreview.status === 'pending'
                          ? 'Awaiting Confirmation'
                          : msg.actionPreview.status === 'confirmed'
                          ? 'Executed'
                          : msg.actionPreview.status === 'failed'
                          ? 'Failed'
                          : 'Cancelled'}
                      </Badge>
                    </div>

                    <div className="text-xs bg-surface-card rounded-lg border border-line p-2.5 space-y-1">
                      <p className="font-medium text-ink-primary">{msg.actionPreview.summary}</p>
                      {msg.actionPreview.currentStock !== undefined && (
                        <p className="text-ink-secondary">
                          Current Stock: <strong className="text-ink-primary">{msg.actionPreview.currentStock}</strong>
                        </p>
                      )}
                      {msg.actionPreview.totalAmount !== undefined && (
                        <p className="text-ink-secondary">
                          Amount: <strong className="text-brand">{formatINR(msg.actionPreview.totalAmount)}</strong>
                        </p>
                      )}
                    </div>

                    {msg.actionPreview.errorMessage && (
                      <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {msg.actionPreview.errorMessage}
                      </p>
                    )}

                    {msg.actionPreview.status === 'pending' && (
                      <div className="flex items-center gap-2">
                        <Button
                          size="xs"
                          variant="primary"
                          onClick={() => handleConfirmPreview(msg.actionPreview!)}
                          icon={<Check className="h-3.5 w-3.5" />}
                        >
                          Confirm Action
                        </Button>
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => handleCancelPreview(msg.actionPreview!.id)}
                          icon={<X className="h-3.5 w-3.5" />}
                        >
                          Cancel
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {msg.followUps && msg.followUps.length > 0 && msg.sender === 'ai' && (
                  <div className="flex flex-wrap gap-1.5">
                    {msg.followUps.map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => runQuery(f)}
                        className="rounded-full border border-brand/30 bg-brand-light/40 px-2.5 py-0.5 text-[11px] font-medium text-brand hover:bg-brand-light"
                      >
                        ↳ {f}
                      </button>
                    ))}
                  </div>
                )}

                {/* Timestamp + Message Tools */}
                <div className="flex items-center gap-2 px-1 text-[10px] text-ink-secondary">
                  <span>{msg.timestamp}</span>
                  {msg.providerLabel && <span>• {msg.providerLabel}</span>}
                  {msg.sender === 'ai' && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(msg.text);
                          showToast('Response copied', { type: 'success' });
                        }}
                        title="Copy response"
                        aria-label="Copy response"
                        className="hover:text-ink-primary p-0.5"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      {speech.ttsSupported && (
                        <button
                          type="button"
                          onClick={() =>
                            speech.isSpeaking
                              ? speech.stopSpeaking()
                              : speech.speakText(msg.text, /[\u0900-\u097F]/.test(msg.text) ? 'hi-IN' : 'en-IN')
                          }
                          title="Read aloud"
                          aria-label="Read response aloud"
                          className="hover:text-ink-primary p-0.5"
                        >
                          {speech.isSpeaking ? <VolumeX className="h-3 w-3 text-brand" /> : <Volume2 className="h-3 w-3" />}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {msg.sender === 'user' && (
                <div className="h-7 w-7 rounded-lg bg-surface-secondary border border-line text-ink-primary flex items-center justify-center shrink-0 mt-0.5">
                  <User className="h-3.5 w-3.5" />
                </div>
              )}
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-brand-light text-brand flex items-center justify-center">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            </div>
            <div className="rounded-2xl border border-line bg-surface-secondary px-3.5 py-2 text-xs text-ink-secondary">
              Calculating from live store records...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Prompt suggestions */}
      <div className="border-t border-line bg-surface-secondary/40 px-3 py-2 overflow-x-auto">
        <div className="flex items-center gap-1.5 w-max">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => runQuery(prompt)}
              className="rounded-full border border-line bg-surface-card px-2.5 py-1 text-[11px] font-medium text-ink-primary hover:border-brand hover:text-brand transition-colors whitespace-nowrap"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-line bg-surface-card p-3 space-y-2">
        {(speech.isListening || voiceDraftOpen || speech.voiceError) && (
          <div className="rounded-lg border border-line bg-surface-secondary/70 px-3 py-2 text-xs space-y-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-medium text-ink-primary flex items-center gap-2">
                {speech.isListening ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
                    Listening ({voiceLang === 'hi-IN' ? 'Hindi/Hinglish' : 'English India'})...
                  </>
                ) : (
                  'Voice Transcript (Editable before sending)'
                )}
              </span>
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Voice language"
                  value={voiceLang}
                  onChange={(e) => setVoiceLang(e.target.value as 'hi-IN' | 'en-IN')}
                  className="h-6 rounded border border-line bg-surface-card px-1.5 text-[11px]"
                >
                  <option value="hi-IN">Hindi / Hinglish (hi-IN)</option>
                  <option value="en-IN">English (en-IN)</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    speech.stopListening();
                    setVoiceDraftOpen(false);
                    speech.setVoiceError(null);
                  }}
                  className="text-ink-secondary hover:text-ink-primary"
                >
                  Dismiss
                </button>
              </div>
            </div>
            {speech.voiceError && <p className="text-[11px] text-amber-600 dark:text-amber-400">{speech.voiceError}</p>}
          </div>
        )}

        {attachedFile && (
          <div className="flex items-center justify-between rounded-lg border border-line bg-surface-secondary px-3 py-1.5 text-xs text-ink-primary">
            <span>Attached: {attachedFile}</span>
            <button type="button" onClick={() => setAttachedFile(null)} aria-label="Remove attachment">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runQuery(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setAttachedFile(f.name);
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Attach bill or CSV (demo)"
            aria-label="Attach file"
            className="h-10 w-10 rounded-control border border-line bg-surface-main text-ink-secondary hover:text-ink-primary hover:bg-surface-secondary flex items-center justify-center shrink-0"
          >
            <Paperclip className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleVoiceToggle}
            title={speech.speechSupported ? 'Voice input (Web Speech API)' : 'Voice transcript fallback'}
            aria-label="Voice input"
            className={cn(
              'h-10 w-10 rounded-control border flex items-center justify-center shrink-0 transition-colors',
              speech.isListening
                ? 'border-red-500 bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400'
                : 'border-line bg-surface-main text-ink-secondary hover:text-ink-primary hover:bg-surface-secondary'
            )}
          >
            {speech.isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask in Hindi, Hinglish, or English..."
            className="flex-1 min-w-0 h-10 rounded-control border border-line bg-surface-main px-3 text-base sm:text-sm text-ink-primary placeholder:text-ink-secondary focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
          <Button type="submit" size="md" icon={<Send className="h-4 w-4" />} aria-label="Send message">
            <span className="hidden sm:inline">Send</span>
          </Button>
        </form>
      </div>
        </>
      )}
    </div>
  );
};
