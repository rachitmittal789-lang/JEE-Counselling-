import { useMemo, useState } from 'react';
import { AdmissionJourney } from './components/AdmissionJourney';
import { CollegeDetailModal } from './components/CollegeDetailModal';
import { CompareCollegesPage } from './components/CompareCollegesPage';
import {
  CounsellingBookingModal,
  CounsellingSection,
} from './components/CounsellingSection';
import { FloatingCompareBar } from './components/FloatingCompareBar';
import { LandingPage } from './components/LandingPage';
import { ManualPreferenceBuilderPage } from './components/ManualPreferenceBuilderPage';
import { PredictorDashboard } from './components/PredictorDashboard';
import { PreferenceSheetPage } from './components/PreferenceSheetPage';
import { ProfileModal } from './components/ProfileModal';
import { RoundWiseCutoffModal } from './components/RoundWiseCutoffModal';
import { TopNav } from './components/TopNav';
import {
  AppSection,
  ManualRequirements,
  PredictedProgram,
  StudentProfile,
} from './types/college';
import { predictPrograms } from './utils/predictionEngine';

export default function App() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [showLanding, setShowLanding] = useState<boolean>(true);
  const [activeSection, setActiveSection] = useState<AppSection>('predictor');
  const [compareIds, setCompareIds] = useState<string[]>([]);

  // Independent Manual Preference Builder state
  const [manualRequirements, setManualRequirements] =
    useState<ManualRequirements | null>(null);
  const [manualIds, setManualIds] = useState<string[]>([]);
  const [pendingManualAdd, setPendingManualAdd] =
    useState<PredictedProgram | null>(null);
  const [manualFeedback, setManualFeedback] = useState<{
    message: string;
    isDuplicate?: boolean;
  } | null>(null);
  const [builderSavedNotice, setBuilderSavedNotice] = useState<string | null>(
    null
  );

  // Modals
  const [detailProgramState, setDetailProgramState] = useState<{
    program: PredictedProgram;
    tab: 'overview' | 'cutoffs';
  } | null>(null);
  const [roundWiseProgram, setRoundWiseProgram] =
    useState<PredictedProgram | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingContext, setBookingContext] = useState<{
    topic?: string;
    manualListCount?: number;
  } | null>(null);

  const predictedPrograms = useMemo(() => {
    if (!profile) return [];
    return predictPrograms(profile);
  }, [profile]);

  const selectedComparePrograms = useMemo(() => {
    return compareIds
      .map((id) => predictedPrograms.find((p) => p.id === id))
      .filter((p): p is PredictedProgram => Boolean(p));
  }, [compareIds, predictedPrograms]);

  const manualPrograms = useMemo(() => {
    return manualIds
      .map((id) => predictedPrograms.find((p) => p.id === id))
      .filter((p): p is PredictedProgram => Boolean(p));
  }, [manualIds, predictedPrograms]);

  const handleSubmitLanding = (newProfile: StudentProfile) => {
    setProfile(newProfile);
    setShowLanding(false);
    setActiveSection('predictor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (section: AppSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleCompare = (program: PredictedProgram) => {
    setCompareIds((prev) => {
      if (prev.includes(program.id)) {
        return prev.filter((id) => id !== program.id);
      }
      if (prev.length >= 5) {
        return prev;
      }
      return [...prev, program.id];
    });
  };

  const handleAddCompare = (program: PredictedProgram) => {
    setCompareIds((prev) => {
      if (prev.includes(program.id) || prev.length >= 5) return prev;
      return [...prev, program.id];
    });
  };

  const handleRemoveCompare = (id: string) => {
    setCompareIds((prev) => prev.filter((item) => item !== id));
  };

  const handleAddToManualPreference = (program: PredictedProgram) => {
    if (!manualRequirements) {
      setPendingManualAdd(program);
      setBuilderSavedNotice(null);
      setActiveSection('manual');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (manualIds.includes(program.id)) {
      setManualFeedback({
        message: `${program.shortName} — ${program.branchName} is already in your Manual Preference List.`,
        isDuplicate: true,
      });
      return;
    }

    setManualIds((prev) => [...prev, program.id]);
    setManualFeedback({
      message: `Added ${program.shortName} — ${program.branchName} to your Manual Preference List.`,
      isDuplicate: false,
    });
  };

  const handleSaveManualRequirements = (req: ManualRequirements) => {
    setManualRequirements(req);
    if (pendingManualAdd) {
      const target = pendingManualAdd;
      setPendingManualAdd(null);
      if (!manualIds.includes(target.id)) {
        setManualIds((prev) => [...prev, target.id]);
      }
      setBuilderSavedNotice(
        `Requirements saved & added ${target.shortName} — ${target.branchName} to your Manual Preference List.`
      );
      setManualFeedback({
        message: `Requirements saved & added ${target.shortName} — ${target.branchName} to your Manual Preference List.`,
        isDuplicate: false,
      });
    } else {
      setBuilderSavedNotice(
        'Requirements updated! All entries in your list have been re-evaluated live.'
      );
    }
  };

  const openStandardBooking = () => {
    setBookingContext(null);
    setShowBookingModal(true);
  };

  if (showLanding || !profile) {
    return (
      <LandingPage
        initialProfile={profile}
        onSubmitProfile={handleSubmitLanding}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopNav
        activeSection={activeSection}
        onNavigate={handleNavigate}
        manualCount={manualPrograms.length}
        compareCount={selectedComparePrograms.length}
        profile={profile}
        onOpenProfile={() => setShowProfileModal(true)}
        onGoHome={() => setShowLanding(true)}
      />

      <main className="flex-1">
        {activeSection === 'predictor' && (
          <PredictorDashboard
            profile={profile}
            programs={predictedPrograms}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            manualIds={manualIds}
            manualFeedback={manualFeedback}
            onDismissFeedback={() => setManualFeedback(null)}
            onAddToManualPreference={handleAddToManualPreference}
            onSelectProgram={(program, tab = 'overview') =>
              setDetailProgramState({ program, tab })
            }
            onOpenRoundWiseModal={(program) => setRoundWiseProgram(program)}
            onGoToManualBuilder={() => handleNavigate('manual')}
            onBookCounselling={openStandardBooking}
            onEditProfile={() => setShowProfileModal(true)}
            journeyTrackerNode={<AdmissionJourney />}
          />
        )}

        {activeSection === 'preference' && (
          <PreferenceSheetPage
            profile={profile}
            onUpdateProfile={(updated) => setProfile(updated)}
            allPrograms={predictedPrograms}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onBookCounselling={openStandardBooking}
          />
        )}

        {activeSection === 'manual' && (
          <ManualPreferenceBuilderPage
            profile={profile}
            requirements={manualRequirements}
            manualPrograms={manualPrograms}
            allPrograms={predictedPrograms}
            pendingProgram={pendingManualAdd}
            justSavedMessage={builderSavedNotice}
            onDismissSavedMessage={() => setBuilderSavedNotice(null)}
            onSaveRequirements={handleSaveManualRequirements}
            onAddProgram={handleAddToManualPreference}
            onRemoveProgram={(id) =>
              setManualIds((prev) => prev.filter((item) => item !== id))
            }
            onReorderPrograms={(nextPrograms) =>
              setManualIds(nextPrograms.map((p) => p.id))
            }
            onClearList={() => setManualIds([])}
            onGoToPredictor={() => handleNavigate('predictor')}
            onSubmitForExpertReview={() => {
              setBookingContext({
                topic: 'Manual Preference List Review',
                manualListCount: manualPrograms.length,
              });
              setShowBookingModal(true);
            }}
          />
        )}

        {activeSection === 'compare' && (
          <CompareCollegesPage
            selectedPrograms={selectedComparePrograms}
            allPrograms={predictedPrograms}
            profile={profile}
            onAddProgram={handleAddCompare}
            onRemoveProgram={handleRemoveCompare}
            onBackToPredictor={() => handleNavigate('predictor')}
            onBookCounselling={openStandardBooking}
          />
        )}

        {activeSection === 'counselling' && (
          <CounsellingSection onOpenBookingModal={openStandardBooking} />
        )}
      </main>

      {/* Quiet Prototype Disclaimer Footer */}
      <footer className="bg-white border-t border-slate-200 py-5 px-4 sm:px-6 lg:px-8 no-print">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-medium text-[#334155]">
          <span>
            PW JEE College Predictor · Find Your College. Compare Your Options. Make the
            Right Choice.
          </span>
          <span>
            Prototype Disclaimer: All predictions, cutoffs, fees, and placement statistics
            are illustrative sample data, not official live counselling results.
          </span>
        </div>
      </footer>

      {/* Floating Compare Bar (visible across Predictor & Preference Sheet) */}
      {activeSection !== 'compare' && (
        <FloatingCompareBar
          selectedPrograms={selectedComparePrograms}
          onRemove={handleRemoveCompare}
          onClearAll={() => setCompareIds([])}
          onCompareNow={() => handleNavigate('compare')}
        />
      )}

      {/* College Detail Modal */}
      {detailProgramState && (
        <CollegeDetailModal
          program={
            predictedPrograms.find((p) => p.id === detailProgramState.program.id) ??
            detailProgramState.program
          }
          profile={profile}
          initialTab={detailProgramState.tab}
          isCompared={compareIds.includes(detailProgramState.program.id)}
          onToggleCompare={handleToggleCompare}
          onBookCounselling={() => {
            setDetailProgramState(null);
            openStandardBooking();
          }}
          onClose={() => setDetailProgramState(null)}
        />
      )}

      {/* Historical Round-wise Cutoff Modal */}
      {roundWiseProgram && (
        <RoundWiseCutoffModal
          program={
            predictedPrograms.find((p) => p.id === roundWiseProgram.id) ??
            roundWiseProgram
          }
          profile={profile}
          onClose={() => setRoundWiseProgram(null)}
        />
      )}

      {/* Edit Student Profile Modal */}
      {showProfileModal && (
        <ProfileModal
          profile={profile}
          onSave={(updated) => setProfile(updated)}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {/* Simulated 1-on-1 Counselling Booking Modal */}
      {showBookingModal && (
        <CounsellingBookingModal
          profile={profile}
          initialTopic={bookingContext?.topic}
          manualListCount={bookingContext?.manualListCount}
          onClose={() => {
            setShowBookingModal(false);
            setBookingContext(null);
          }}
        />
      )}
    </div>
  );
}
