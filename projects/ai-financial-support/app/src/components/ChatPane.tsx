import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, FileText, RotateCcw, SendHorizontal, ShieldAlert } from 'lucide-react';
import { JOURNEY_LABELS } from '../data/voiceflowSpec.ts';
import type { ChatMessage, ExecutionMode, JourneyId, QuickReplyOption } from '../types/conversation.ts';

interface ChatPaneProps {
  messages: ChatMessage[];
  currentJourney: JourneyId;
  mode: ExecutionMode;
  isProcessing: boolean;
  conversationEnded: boolean;
  onQuickReply: (option: QuickReplyOption) => void;
  onSendText: (text: string) => void;
  onRestart: () => void;
}

export const ChatPane: React.FC<ChatPaneProps> = ({
  messages,
  currentJourney,
  mode,
  isProcessing,
  conversationEnded,
  onQuickReply,
  onSendText,
  onRestart,
}) => {
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    // Scroll only the message list, so the page itself stays put (scrollIntoView
    // also scrolled the window, which jumped past the header on phones).
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    // After the first message, also bring the latest reply into view on small
    // screens, where the message list grows with the page instead of scrolling.
    if (messages.length > 1) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages.length, isProcessing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isProcessing) return;
    setDraft('');
    onSendText(trimmed);
  };

  // Show quick replies only from the latest assistant message that has them (and only if conversation hasn't ended)
  const latestMessageWithButtonsId = !conversationEnded
    ? [...messages]
        .reverse()
        .find((m) => m.role === 'assistant' && m.quickReplies && m.quickReplies.length > 0)?.id
    : undefined;

  return (
    <section
      aria-label="Northstar Financial support chat"
      className="flex flex-col h-full bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Prototype Disclosure Strip */}
      <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldAlert className="w-3.5 h-3.5 text-sky-800 shrink-0" aria-hidden="true" />
          <span className="truncate">
            Fictional portfolio prototype · No real financial accounts or live representatives are connected
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-500 shrink-0">
          <span>{JOURNEY_LABELS[currentJourney]}</span>
        </div>
      </div>

      {/* Scrollable Message Thread */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-5 py-6 space-y-5"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
      >
        {messages.map((msg) => {
          const isCustomer = msg.role === 'customer';
          const isSystemNotice = msg.role === 'system_notice';
          const showButtons =
            msg.id === latestMessageWithButtonsId &&
            msg.quickReplies &&
            msg.quickReplies.length > 0;

          if (isSystemNotice) {
            return (
              <div
                key={msg.id}
                role="alert"
                className="p-3.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-950 text-sm flex items-start gap-2.5"
              >
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-medium text-xs text-amber-900">Prototype notice</p>
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                </div>
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
            >
              {/* Speaker + Timestamp Metadata (unboxed text, zero pills) */}
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5 px-1">
                <span className="font-medium text-slate-700">
                  {isCustomer ? 'Customer' : 'Northstar Assistant'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-mono text-[11px]">{msg.timestamp}</span>
              </div>

              {/* Message Surface */}
              <div
                className={`max-w-[85%] sm:max-w-[78%] rounded-xl px-4 py-3 text-[15px] leading-relaxed whitespace-pre-line ${
                  isCustomer
                    ? 'bg-sky-900 text-white'
                    : msg.isUrgentSafety
                    ? 'bg-red-50 border border-red-300 text-slate-900'
                    : msg.isSummaryCard
                    ? 'bg-sky-50/70 border border-sky-200 text-slate-900'
                    : 'bg-slate-100 text-slate-900'
                }`}
              >
                {msg.isUrgentSafety && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-red-800 mb-2">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Urgent support guidance</span>
                  </div>
                )}
                {msg.isSummaryCard && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-900 mb-2">
                    <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Prepared handoff summary (for your review)</span>
                  </div>
                )}
                {msg.text}
              </div>

              {/* Quick-Reply Buttons from Voiceflow Workflow */}
              {showButtons && (
                <div
                  className="mt-3 flex flex-wrap gap-2 max-w-[92%]"
                  role="group"
                  aria-label="Suggested responses"
                >
                  {msg.quickReplies!.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isProcessing}
                      onClick={() => onQuickReply(opt)}
                      className="min-h-[40px] px-4 py-2 rounded-lg border border-sky-800/25 bg-white text-sky-950 text-sm font-medium hover:bg-sky-50 hover:border-sky-800/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer text-left"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {isProcessing && (
          <div className="flex flex-col items-start">
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5 px-1">
              <span className="font-medium text-slate-700">Northstar Assistant</span>
              <span aria-hidden="true">·</span>
              <span>{mode === 'live_ai' ? 'Thinking with Gemini...' : 'Processing...'}</span>
            </div>
            <div className="bg-slate-100 rounded-xl px-4 py-3 text-sm text-slate-600">
              Reviewing your message...
            </div>
          </div>
        )}

        {conversationEnded && (
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-4 text-sm text-slate-600">
            <span>This conversation flow has reached an exit node.</span>
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-sky-900 text-white text-sm font-medium hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Start new conversation</span>
            </button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Message Input Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-slate-200 bg-slate-50/70"
      >
        <div className="flex items-center gap-2.5">
          <label htmlFor="chat-input" className="sr-only">
            Message Northstar Assistant
          </label>
          <input
            ref={inputRef}
            id="chat-input"
            type="text"
            value={draft}
            disabled={isProcessing}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={
              conversationEnded
                ? 'Type a new message or restart the conversation...'
                : mode === 'live_ai'
                ? 'Ask a question in natural language or use the options above...'
                : 'Type a simulated customer message or click an option above...'
            }
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-[15px] focus:outline-none focus:border-sky-800 focus:ring-2 focus:ring-sky-800/15 disabled:bg-slate-100"
          />
          <button
            type="submit"
            disabled={!draft.trim() || isProcessing}
            aria-label="Send message"
            className="min-h-[44px] px-5 py-2.5 rounded-lg bg-sky-900 text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 transition-colors duration-150 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Send</span>
            <SendHorizontal className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </section>
  );
};
