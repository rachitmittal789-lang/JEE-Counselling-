import React from 'react';
import { ArrowRight, GitCompare, X } from 'lucide-react';
import { PredictedProgram } from '../types/college';

interface FloatingCompareBarProps {
  selectedPrograms: PredictedProgram[];
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onCompareNow: () => void;
}

export const FloatingCompareBar: React.FC<FloatingCompareBarProps> = ({
  selectedPrograms,
  onRemove,
  onClearAll,
  onCompareNow,
}) => {
  if (selectedPrograms.length === 0) return null;

  const needsOneMore = selectedPrograms.length < 2;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 bg-[#0B172F] text-white border-t border-slate-700 shadow-[0_-10px_30px_rgba(15,23,42,0.3)] no-print"
      role="region"
      aria-label="Selected colleges for comparison"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3 overflow-x-auto pb-1 md:pb-0 min-w-0">
          <div className="flex items-center gap-2 shrink-0 pr-3 border-r border-slate-700">
            <GitCompare className="w-4 h-4 text-blue-400 shrink-0" />
            <span className="text-sm font-bold tabular-nums whitespace-nowrap">
              {selectedPrograms.length} / 5 Selected
            </span>
          </div>

          <div className="flex items-center gap-2">
            {selectedPrograms.map((item) => (
              <div
                key={item.id}
                className="inline-flex items-center gap-2 bg-slate-800 border border-slate-600 rounded-lg px-3 py-1.5 text-[13px] shrink-0"
              >
                <span className="font-semibold text-white whitespace-nowrap">
                  {item.shortName} · {item.branchShort}
                </span>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  className="text-slate-300 hover:text-white cursor-pointer"
                  aria-label={`Remove ${item.shortName} ${item.branchShort} from comparison`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
          {needsOneMore && (
            <span className="text-xs font-medium text-amber-300 whitespace-nowrap">
              Add 1 more option for side-by-side view
            </span>
          )}
          <button
            type="button"
            onClick={onClearAll}
            className="text-sm font-semibold text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={onCompareNow}
            className="px-4 py-2.5 rounded-lg text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 bg-blue-600 hover:bg-blue-500 text-white cursor-pointer shadow-xs"
          >
            <span>Compare Selected Colleges</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
