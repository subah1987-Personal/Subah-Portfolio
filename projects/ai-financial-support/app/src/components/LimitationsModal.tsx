import React from 'react';
import { X } from 'lucide-react';
import { VOICEFLOW_DIFFERENCES } from '../data/voiceflowSpec.ts';

interface LimitationsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LimitationsModal: React.FC<LimitationsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="limitations-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="limitations-modal-title" className="text-base font-semibold text-slate-900">
              Voiceflow Fidelity, Limitations & Differences
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Plain-language summary for portfolio reviewers and stakeholders
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-sm text-slate-700">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-700">
            Northstar Financial is a fictional financial services brand created for a conversation design portfolio. This prototype preserves the four core Voiceflow journeys (J1–J4), safety boundaries, crisis guidance, and consent-based human handoff workflow. It cannot access real financial accounts, reverse payments, or connect to live customer support representatives.
          </div>

          <div className="space-y-3">
            {VOICEFLOW_DIFFERENCES.map((diff) => (
              <div key={diff.id} className="pb-3 border-b border-slate-200 last:border-b-0 space-y-1">
                <h3 className="text-sm font-semibold text-slate-900">{diff.area}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-medium text-slate-800">Original Voiceflow file: </span>
                  {diff.originalVoiceflowState}
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  <span className="font-medium text-sky-900">Prototype behaviour: </span>
                  {diff.prototypeHandling}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-sky-900 text-white text-sm font-medium hover:bg-sky-800 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
