import { useEffect, useState } from 'react';
import { Download, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { ChatPane } from './components/ChatPane.tsx';
import { InspectorPanel } from './components/InspectorPanel.tsx';
import { JourneyOverviewModal } from './components/JourneyOverviewModal.tsx';
import { LimitationsModal } from './components/LimitationsModal.tsx';
import {
  buildTranscriptText,
  createInitialState,
  processQuickReply,
  processUserText,
} from './engine/conversationEngine.ts';
import type { ConversationState, ExecutionMode, QuickReplyOption } from './types/conversation.ts';

// Set for the GitHub Pages build, which has no server, so only Simulation Mode can run.
const IS_STATIC_DEMO = import.meta.env.VITE_STATIC_DEMO === 'true';

export default function App() {
  const [state, setState] = useState<ConversationState>(() => createInitialState('simulation', 1));
  const [isProcessing, setIsProcessing] = useState(false);
  const [showInspector, setShowInspector] = useState(true);
  const [isLimitationsOpen, setIsLimitationsOpen] = useState(false);
  const [isJourneyOverviewOpen, setIsJourneyOverviewOpen] = useState(false);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    if (IS_STATIC_DEMO) return;
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: { geminiConfigured?: boolean }) => {
        setGeminiConfigured(Boolean(data.geminiConfigured));
      })
      .catch(() => {
        setGeminiConfigured(null);
      });
  }, []);

  const handleModeChange = (nextMode: ExecutionMode) => {
    if (nextMode === state.mode) return;
    setState((prev) => ({
      ...prev,
      mode: nextMode,
      routingDecisions: [
        ...prev.routingDecisions,
        {
          id: `route_mode_${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
          mode: nextMode,
          fromJourney: prev.currentJourney,
          toJourney: prev.currentJourney,
          triggerType: 'system',
          routeName: 'mode_switch',
          reason:
            nextMode === 'live_ai'
              ? 'Switched to Live AI Mode (Gemini NLU & dynamic playbook responses).'
              : 'Switched to Simulation Mode (predefined Voiceflow paths, zero API calls).',
          userInput: '(Mode switched)',
        },
      ],
    }));
  };

  const handleRestart = () => {
    setIsProcessing(false);
    setState((prev) => createInitialState(prev.mode, prev.variables.sessions + 1));
  };

  const handleQuickReply = async (option: QuickReplyOption) => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      const next = await processQuickReply(state, option);
      setState(next);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSendText = async (text: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      const next = await processUserText(state, text);
      setState(next);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadTranscript = () => {
    const content = buildTranscriptText(state);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `northstar-financial-transcript-${dateStamp}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Portfolio context for visitors arriving from a job application */}
      <div
        role="note"
        className="bg-sky-900 text-sky-100 text-xs sm:text-[13px] px-4 sm:px-6 py-2 flex flex-wrap items-center gap-x-4 gap-y-1"
      >
        <span className="font-semibold text-white">Concept prototype by Subah Shekar</span>
        <span className="text-sky-200">Pick a topic or type a message to try a conversation path.</span>
        <span className="flex gap-4 sm:ml-auto">
          <a
            href="https://github.com/subah1987-Personal/Subah-Portfolio/tree/main/projects/ai-financial-support"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 text-sky-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200"
          >
            Read the case study
          </a>
          <a
            href="walkthroughs/"
            className="underline underline-offset-2 text-sky-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200"
          >
            Watch walkthroughs
          </a>
        </span>
      </div>

      {/* Three-Zone Top Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title */}
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-sky-900 shrink-0"
            >
              <rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" strokeWidth="1.75" />
              <path
                d="M12 5.5L13.9 10.1L18.5 12L13.9 13.9L12 18.5L10.1 13.9L5.5 12L10.1 10.1L12 5.5Z"
                fill="currentColor"
              />
            </svg>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              Northstar Financial
            </span>
          </div>

          {/* Zone 2: Concise Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => setIsJourneyOverviewOpen(true)}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Journey Overview
            </button>
            {!IS_STATIC_DEMO && (
              <button
                type="button"
                onClick={() => setIsLimitationsOpen(true)}
                className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Voiceflow Limitations
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowInspector((prev) => !prev)}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showInspector ? 'Recording View' : 'Designer View'}
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadTranscript}
              aria-label="Download transcript"
              className="min-h-[40px] px-4 py-2 rounded-lg bg-sky-900 text-white text-xs sm:text-sm font-medium inline-flex items-center gap-2 hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Download transcript</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-4 flex flex-col gap-4">
        {/* Workspace Toolbar (Mode Switch, Restart, Testing Panel Toggle) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Execution mode"
              className="inline-flex items-center p-1 bg-slate-200/75 rounded-lg"
            >
              <button
                type="button"
                onClick={() => handleModeChange('simulation')}
                aria-pressed={state.mode === 'simulation'}
                className={`min-h-[34px] px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  state.mode === 'simulation'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Simulation Mode
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('live_ai')}
                aria-pressed={state.mode === 'live_ai'}
                disabled={IS_STATIC_DEMO}
                aria-describedby={IS_STATIC_DEMO ? 'live-ai-unavailable' : undefined}
                className={`min-h-[34px] px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                  state.mode === 'live_ai'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Live AI Mode (Gemini)
              </button>
            </div>

            {IS_STATIC_DEMO && (
              <span id="live-ai-unavailable" className="text-xs text-slate-600">
                Live AI Mode needs a server with a Gemini API key, so it's off in this online version.
              </span>
            )}

            {state.mode === 'live_ai' && geminiConfigured === false && (
              <span className="text-xs text-amber-800 font-medium">
                Gemini key not detected in Secrets · Live AI calls will return a setup notice
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {!IS_STATIC_DEMO && (
            <button
              type="button"
              onClick={() => setIsLimitationsOpen(true)}
              className="md:hidden min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Limitations
            </button>
            )}

            <button
              type="button"
              onClick={handleRestart}
              className="min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-medium text-slate-700 inline-flex items-center gap-1.5 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restart conversation</span>
            </button>

            <button
              type="button"
              onClick={() => setShowInspector((prev) => !prev)}
              aria-expanded={showInspector}
              className="min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-medium text-slate-700 inline-flex items-center gap-1.5 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showInspector ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hide testing panel</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Show testing panel</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Chat + Collapsible Testing Panel Grid */}
        <div
          className={`flex-1 min-h-0 grid gap-5 lg:h-[calc(100vh-150px)] min-h-[540px] ${
            showInspector
              ? 'grid-cols-1 lg:grid-cols-[minmax(0,1fr)_420px]'
              : 'grid-cols-1 max-w-3xl w-full mx-auto'
          }`}
        >
          <div className="min-h-0 h-full">
            <ChatPane
              messages={state.messages}
              currentJourney={state.currentJourney}
              mode={state.mode}
              isProcessing={isProcessing}
              conversationEnded={state.conversationEnded}
              onQuickReply={handleQuickReply}
              onSendText={handleSendText}
              onRestart={handleRestart}
            />
          </div>

          {showInspector && (
            <div className="min-h-0 h-full">
              <InspectorPanel state={state} />
            </div>
          )}
        </div>
      </main>

      <LimitationsModal
        isOpen={isLimitationsOpen}
        onClose={() => setIsLimitationsOpen(false)}
      />

      <JourneyOverviewModal
        isOpen={isJourneyOverviewOpen}
        onClose={() => setIsJourneyOverviewOpen(false)}
        onRunSamplePrompt={(prompt) => handleSendText(prompt)}
      />
    </div>
  );
}
