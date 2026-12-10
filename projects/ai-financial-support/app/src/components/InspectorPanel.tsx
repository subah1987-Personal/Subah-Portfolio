import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  GitBranch,
  Info,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { JOURNEY_LABELS, NODE_LABELS, VOICEFLOW_DIFFERENCES } from '../data/voiceflowSpec.ts';

// The online (GitHub Pages) build leaves out the Voiceflow audit notes.
const IS_STATIC_DEMO = import.meta.env.VITE_STATIC_DEMO === 'true';
import type { ConversationState } from '../types/conversation.ts';

interface InspectorPanelProps {
  state: ConversationState;
}

type InspectorTab = 'overview' | 'variables' | 'transitions' | 'differences';

export const InspectorPanel: React.FC<InspectorPanelProps> = ({ state }) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('overview');
  const [showSystemVars, setShowSystemVars] = useState(false);

  const latestRoute = state.routingDecisions[state.routingDecisions.length - 1];

  const consentText =
    state.variables.summary_consent === 'true'
      ? 'Consented (true)'
      : state.variables.summary_consent === 'false'
      ? 'Declined (false)'
      : 'Not asked yet (null)';

  const approvalText =
    state.variables.summary_approved === 'true'
      ? 'Approved to share (true)'
      : state.variables.summary_approved === 'false'
      ? 'Not approved (false)'
      : 'Pending / not reached (null)';

  const renderConsentIcon = (val: 'true' | 'false' | null) => {
    if (val === 'true') {
      return <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />;
    }
    if (val === 'false') {
      return <XCircle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />;
    }
    return <Info className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />;
  };

  return (
    <aside
      aria-label="Conversation designer testing panel"
      className="flex flex-col h-full bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Panel Header & Segmented Tabs */}
      <div className="px-4 pt-4 pb-3 border-b border-slate-200 bg-slate-50/80 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Designer Testing Panel
            </h2>
            <p className="text-xs text-slate-500">
              Voiceflow runtime state · {state.mode === 'live_ai' ? 'Live AI Mode' : 'Simulation Mode'}
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {state.transitions.length} steps
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Testing panel views"
          className="grid grid-cols-4 gap-1 p-1 bg-slate-200/70 rounded-lg"
        >
          {(
            [
              { id: 'overview', label: 'State' },
              { id: 'variables', label: 'Variables' },
              { id: 'transitions', label: 'Trace' },
              { id: 'differences', label: 'VF Audit' },
            ] as const
          )
            .filter((tab) => !IS_STATIC_DEMO || tab.id !== 'differences')
            .map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 text-sm">
        {activeTab === 'overview' && (
          <>
            {/* Current Journey & Playbook */}
            <div className="space-y-2.5 pb-4 border-b border-slate-200">
              <div className="text-xs font-medium text-slate-500">Current conversation journey</div>
              <div className="text-sm font-semibold text-slate-900">
                {JOURNEY_LABELS[state.currentJourney]}
              </div>
              <div className="text-xs text-slate-600 space-y-1">
                <div>
                  <span className="text-slate-500">Active node:</span>{' '}
                  <span className="font-medium text-slate-800">{NODE_LABELS[state.currentNode]}</span>
                </div>
                <div>
                  <span className="text-slate-500">Agent playbook:</span>{' '}
                  <span className="font-medium text-slate-800">{state.activeAgentName}</span>
                </div>
              </div>
            </div>

            {/* Consent & Approval Status */}
            <div className="space-y-2.5 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>Consent and approval status</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2 py-1">
                  <span className="font-mono text-slate-700">summary_consent</span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
                    {renderConsentIcon(state.variables.summary_consent)}
                    <span>{consentText}</span>
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 py-1">
                  <span className="font-mono text-slate-700">summary_approved</span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
                    {renderConsentIcon(state.variables.summary_approved)}
                    <span>{approvalText}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Latest Routing Decision */}
            <div className="space-y-2.5 pb-4 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Latest routing decision</span>
                {latestRoute && (
                  <span className="text-[11px] font-mono tabular-nums text-slate-500">
                    {latestRoute.timestamp}
                  </span>
                )}
              </div>
              {latestRoute ? (
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center gap-2 text-slate-800 font-medium">
                    <span className="font-mono">{latestRoute.routeName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{latestRoute.triggerType.replace('_', ' ')}</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{latestRoute.reason}</p>
                </div>
              ) : (
                <p className="text-xs text-slate-500">No routing decisions recorded yet.</p>
              )}

              {state.routingDecisions.length > 1 && (
                <div className="pt-2 space-y-2">
                  <div className="text-[11px] font-medium text-slate-500">Routing history</div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {[...state.routingDecisions]
                      .reverse()
                      .slice(1, 7)
                      .map((r) => (
                        <div
                          key={r.id}
                          className="text-xs py-1.5 border-t border-slate-100 flex flex-col gap-0.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-slate-700">
                            <span className="font-mono font-medium truncate">{r.routeName}</span>
                            <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">
                              {r.timestamp}
                            </span>
                          </div>
                          <span className="text-slate-500 line-clamp-2">{r.reason}</span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>

            {/* Errors & Fallback Events */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Errors and fallback events</span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {state.diagnostics.length}
                </span>
              </div>
              {state.diagnostics.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No errors, safety guardrails, or fallback events triggered in this session.
                </p>
              ) : (
                <div className="space-y-2">
                  {[...state.diagnostics].reverse().map((diag) => (
                    <div
                      key={diag.id}
                      className={`p-2.5 rounded-lg border text-xs space-y-1 ${
                        diag.level === 'error'
                          ? 'bg-red-50 border-red-200 text-red-950'
                          : diag.level === 'guardrail'
                          ? 'bg-amber-50 border-amber-200 text-amber-950'
                          : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-medium">
                        <span className="inline-flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{diag.title}</span>
                        </span>
                        <span className="font-mono tabular-nums text-[11px] opacity-75">
                          {diag.timestamp}
                        </span>
                      </div>
                      <p className="leading-relaxed opacity-90">{diag.detail}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'variables' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-slate-700">Voiceflow project variables</h3>
              <p className="text-xs text-slate-500">
                Live variable state preserved from the Voiceflow schema.
              </p>
            </div>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
              {(
                [
                  ['support_reason', state.variables.support_reason],
                  ['customer_issue', state.variables.customer_issue],
                  ['summary_consent', state.variables.summary_consent],
                  ['summary_approved', state.variables.summary_approved],
                  ['handoff_summary', state.variables.handoff_summary],
                ] as Array<[string, string | null]>
              ).map(([key, val]) => (
                <div key={key} className="p-3 bg-white space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-sky-900">{key}</span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {val === null ? 'null' : val === '' ? 'empty' : 'set'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-700 whitespace-pre-line break-words">
                    {val === null ? (
                      <span className="italic text-slate-400">Not set</span>
                    ) : val === '' ? (
                      <span className="italic text-slate-400">"" (cleared)</span>
                    ) : (
                      val
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowSystemVars((prev) => !prev)}
                className="text-xs font-medium text-sky-900 hover:underline cursor-pointer"
              >
                {showSystemVars ? 'Hide system variables' : 'Show system context variables'}
              </button>

              {showSystemVars && (
                <div className="mt-2.5 divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden text-xs">
                  <div className="p-2.5 flex justify-between gap-2">
                    <span className="font-mono text-slate-600">locale</span>
                    <span className="font-mono text-slate-900">{state.variables.locale}</span>
                  </div>
                  <div className="p-2.5 flex justify-between gap-2">
                    <span className="font-mono text-slate-600">sessions</span>
                    <span className="font-mono tabular-nums text-slate-900">
                      {state.variables.sessions}
                    </span>
                  </div>
                  <div className="p-2.5 space-y-1">
                    <div className="font-mono text-slate-600">last_utterance</div>
                    <div className="text-slate-800 break-words">
                      {state.variables.last_utterance ?? 'null'}
                    </div>
                  </div>
                  <div className="p-2.5 space-y-1">
                    <div className="font-mono text-slate-600">last_response</div>
                    <div className="text-slate-800 line-clamp-3 break-words">
                      {state.variables.last_response ?? 'null'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'transitions' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-slate-700">Conversation transitions</h3>
              <p className="text-xs text-slate-500">
                Chronological node and journey transitions for this session.
              </p>
            </div>
            <ol className="space-y-2.5">
              {[...state.transitions].reverse().map((tr) => (
                <li
                  key={tr.id}
                  className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                      <GitBranch className="w-3.5 h-3.5 text-sky-800 shrink-0" aria-hidden="true" />
                      <span className="truncate">{tr.trigger}</span>
                    </span>
                    <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">
                      {tr.timestamp}
                    </span>
                  </div>
                  <div className="text-slate-600">
                    <span>{tr.fromNode}</span>
                    <span className="mx-1.5 text-slate-400" aria-hidden="true">→</span>
                    <span className="font-medium text-slate-900">{tr.toNode}</span>
                  </div>
                  {tr.voiceflowEdgeId && (
                    <div className="font-mono text-[11px] text-slate-400">
                      Voiceflow ID: {tr.voiceflowEdgeId}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </div>
        )}

        {activeTab === 'differences' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-slate-700">
                Voiceflow export audit & differences
              </h3>
              <p className="text-xs text-slate-500">
                Plain-language notes on how this prototype preserves and adapts the attached Voiceflow file.
              </p>
            </div>
            <div className="space-y-3">
              {VOICEFLOW_DIFFERENCES.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-lg border border-slate-200 bg-white space-y-1.5 text-xs"
                >
                  <div className="font-semibold text-slate-900">{item.area}</div>
                  <p className="text-slate-600 leading-relaxed">
                    <span className="font-medium text-slate-700">In Voiceflow export: </span>
                    {item.originalVoiceflowState}
                  </p>
                  <p className="text-slate-700 leading-relaxed">
                    <span className="font-medium text-sky-900">In this prototype: </span>
                    {item.prototypeHandling}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
