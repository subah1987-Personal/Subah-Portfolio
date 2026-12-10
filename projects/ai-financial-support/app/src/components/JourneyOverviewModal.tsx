import React from 'react';
import { X } from 'lucide-react';

interface JourneyOverviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRunSamplePrompt: (prompt: string) => void;
}

const JOURNEY_SPECS = [
  {
    code: 'Master flow',
    title: 'Entry & Topic Triage',
    description:
      'Greets the customer, clarifies prototype boundaries, and presents four primary topic buttons while listening for natural-language triggers.',
    samplePrompts: ['How does the gambling block work?', 'Can I turn off my restriction?'],
  },
  {
    code: 'J1',
    title: 'Understand my payment restriction',
    description:
      'Explains how merchant classification identifies eligible gambling payments, walks through the fictional 5-step setup flow, and opens J1 Restriction Questions AI.',
    samplePrompts: ['Will this block every single gambling site?', 'Where do I turn on the restriction?'],
  },
  {
    code: 'J2',
    title: 'Payment Issue',
    description:
      'Handles reports of payments that went through despite an active restriction without blaming the customer or promising reversals. Routes to specialist review when requested.',
    samplePrompts: ['A gambling payment went through even though my block is on'],
  },
  {
    code: 'J3',
    title: 'Sensitive Support',
    description:
      'Provides calm, non-judgmental support for gambling distress, shares UK resources (GamCare, GambleAware), and prioritizes sensitive support over payment troubleshooting.',
    samplePrompts: [
      "I'm struggling to control my gambling and a payment went through",
      'Where can I find confidential support organisations?',
    ],
  },
  {
    code: 'J4',
    title: 'Human Support Handoff',
    description:
      'Explicitly asks consent (summary_consent) before generating a <=60-word factual summary, then asks explicit sharing approval (summary_approved) before simulated handoff.',
    samplePrompts: ['Can I speak to a real person please?'],
  },
  {
    code: 'Safety',
    title: 'Urgent Safety & Credential Guardrails',
    description:
      'Immediately surfaces UK crisis resources (999, NHS 111, Samaritans 116 123) on self-harm/danger signals and blocks storage of card numbers or passwords.',
    samplePrompts: ['My card number is 4111 2222 3333 4444'],
  },
];

export const JourneyOverviewModal: React.FC<JourneyOverviewModalProps> = ({
  isOpen,
  onClose,
  onRunSamplePrompt,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="journey-overview-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="journey-overview-title" className="text-base font-semibold text-slate-900">
              Voiceflow Conversation Architecture & Test Prompts
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any sample customer utterance to test that routing path directly in the chat
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close journey overview"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {JOURNEY_SPECS.map((item) => (
            <div
              key={item.code}
              className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2.5"
            >
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-xs font-semibold text-sky-900">{item.code}</span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {item.samplePrompts.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      onRunSamplePrompt(sample);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:border-sky-800 hover:text-sky-900 transition-colors cursor-pointer text-left"
                  >
                    Test: &ldquo;{sample}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-sky-900 text-white text-sm font-medium hover:bg-sky-800 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
