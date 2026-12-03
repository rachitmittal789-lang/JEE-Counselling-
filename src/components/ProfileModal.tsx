import React, { useState } from 'react';
import { Info, X } from 'lucide-react';
import { INDIAN_STATES_AND_UTS } from '../data/indianStates';
import { Category, Gender, StudentProfile } from '../types/college';
import { getCategoryRankNote } from '../utils/predictionEngine';

interface ProfileModalProps {
  profile: StudentProfile;
  onSave: (updated: StudentProfile) => void;
  onClose: () => void;
}

const CATEGORIES: Category[] = [
  'General',
  'GEN-EWS',
  'OBC-NCL',
  'SC',
  'ST',
  'PwD',
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  onSave,
  onClose,
}) => {
  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [jeeMainRank, setJeeMainRank] = useState(String(profile.jeeMainRank));
  const [category, setCategory] = useState<Category>(profile.category);
  const [domicileState, setDomicileState] = useState(profile.domicileState);
  const [gender, setGender] = useState<Gender>(profile.gender);
  const [jeeAdvancedRank, setJeeAdvancedRank] = useState(
    profile.jeeAdvancedRank ? String(profile.jeeAdvancedRank) : ''
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mainRank = Math.max(1, Number(jeeMainRank) || 1);
    const advRank = jeeAdvancedRank.trim()
      ? Math.max(1, Number(jeeAdvancedRank) || 1)
      : undefined;

    onSave({
      fullName: fullName.trim() || profile.fullName,
      email: email.trim() || profile.email,
      jeeMainRank: Math.round(mainRank),
      category,
      domicileState,
      gender,
      jeeAdvancedRank: advRank ? Math.round(advRank) : undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2
              id="profile-modal-title"
              className="font-display text-lg font-bold text-slate-900"
            >
              Student Profile Details
            </h2>
            <p className="text-xs text-slate-500">
              Updating your rank or category recalculates all college predictions.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
            aria-label="Close profile dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                JEE Main Rank
              </label>
              <input
                type="number"
                min={1}
                value={jeeMainRank}
                onChange={(e) => setJeeMainRank(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {category !== 'General' && (
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900">
              <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <span>{getCategoryRankNote(category)}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Domicile State
              </label>
              <select
                value={domicileState}
                onChange={(e) => setDomicileState(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {INDIAN_STATES_AND_UTS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Gender
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['Male', 'Female'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2 text-sm font-medium rounded-lg border cursor-pointer ${
                      gender === g
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              JEE Advanced Rank (Optional)
            </label>
            <input
              type="number"
              min={1}
              value={jeeAdvancedRank}
              onChange={(e) => setJeeAdvancedRank(e.target.value)}
              placeholder="Optional for IIT predictions"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              Update Predictions
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
