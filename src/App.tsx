import { useMemo, useState } from 'react';
import { AdmissionJourney } from './components/AdmissionJourney';
import { CollegeDetailModal } from './components/CollegeDetailModal';
import { CompareCollegesPage } from './components/CompareCollegesPage';
import {
  CounsellingBookingModal,
  CounsellingSection,
} from './components/CounsellingSection';
import { LandingPage } from './components/LandingPage';
import { ManualPreferenceBuilderPage } from './components/ManualPreferenceBuilderPage';
import {
  ManualAddFeedback,
  PredictorDashboard,
} from './components/PredictorDashboard';
import { PreferenceSheetPage } from './components/PreferenceSheetPage';
import { ProfileModal } from './components/ProfileModal';
import { RoundWiseCutoffModal } from './components/RoundWiseCutoffModal';
import { TopNav } from './components/TopNav';
import { VideoGuidesPage } from './components/VideoGuidesPage';
import {
  AppSection,
  ManualPreferenceChoice,
  ManualRequirements,
  PredictedProgram,
  PreferenceListItem,
  PreferenceStrategyKey,
  StudentProfile,
} from './types/college';
import { evaluateManualProgram } from './utils/manualPreferenceEvaluator';
import { predictPrograms } from './utils/predictionEngine';

export default function App() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [showLanding, setShowLanding] = useState<boolean>(true);
  const [activeSection, setActiveSection] = useState<AppSection>('predictor');
  const [passUnlocked, setPassUnlocked] = useState<boolean>(false);

  // Collection B: Independent Compare Colleges selections (managed exclusively inside Compare Colleges)
  const [compareSelections, setCompareSelections] = useState<string[]>([]);

  // Collection A: Independent Manual Preference Builder state & manualPreferenceChoices
  const [manualRequirements, setManualRequirements] =
    useState<ManualRequirements | null>(null);
  const [manualChoiceEntries, setManualChoiceEntries] = useState<
    { programId: string; addedAt: string }[]
  >([]);
  const [pendingManualAdd, setPendingManualAdd] =
    useState<PredictedProgram | null>(null);
  const [manualFeedback, setManualFeedback] =
    useState<ManualAddFeedback | null>(null);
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
  const [syncedGeneratedList, setSyncedGeneratedList] = useState<{
    strategy: PreferenceStrategyKey;
    items: PreferenceListItem[];
  } | null>(null);

  const predictedPrograms = useMemo(() => {
    if (!profile) return [];
    return predictPrograms(profile);
  }, [profile]);

  const selectedComparePrograms = useMemo(() => {
    return compareSelections
      .map((id) => predictedPrograms.find((p) => p.id === id))
      .filter((p): p is PredictedProgram => Boolean(p));
  }, [compareSelections, predictedPrograms]);

  const manualPreferenceChoices = useMemo<ManualPreferenceChoice[]>(() => {
    if (!profile) return [];
    return manualChoiceEntries
      .map((entry) => {
        const prog = predictedPrograms.find((p) => p.id === entry.programId);
        if (!prog) return null;
        const evaluation = manualRequirements
          ? evaluateManualProgram(prog, manualRequirements, profile)
          : {
              status: 'good' as const,
              headline: 'Added to Manual Preference List',
              explanation: 'Set your requirements to evaluate this option.',
              warnings: [],
            };
        return {
          program: prog,
          evaluation,
          addedAt: entry.addedAt,
        };
      })
      .filter((item): item is ManualPreferenceChoice => Boolean(item));
  }, [manualChoiceEntries, predictedPrograms, manualRequirements, profile]);

  const manualIds = useMemo(
    () => manualPreferenceChoices.map((c) => c.program.id),
    [manualPreferenceChoices]
  );

  const manualPrograms = useMemo(
    () => manualPreferenceChoices.map((c) => c.program),
    [manualPreferenceChoices]
  );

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

  // Dedicated handlers for compareSelections (Compare Colleges ONLY)
  const handleAddCompareSelection = (program: PredictedProgram) => {
    setCompareSelections((prev) => {
      if (prev.includes(program.id) || prev.length >= 5) return prev;
      return [...prev, program.id];
    });
  };

  const handleToggleCompareSelection = (program: PredictedProgram) => {
    setCompareSelections((prev) => {
      if (prev.includes(program.id)) {
        return prev.filter((id) => id !== program.id);
      }
      if (prev.length >= 5) return prev;
      return [...prev, program.id];
    });
  };

  const handleRemoveCompareSelection = (id: string) => {
    setCompareSelections((prev) => prev.filter((item) => item !== id));
  };

  const handleClearCompareSelections = () => {
    setCompareSelections([]);
  };

  // Dedicated handlers for manualPreferenceChoices (College Predictor + Manual Preference Builder ONLY)
  const handleAddToManualPreference = (program: PredictedProgram) => {
    if (!manualRequirements || !profile) {
      setPendingManualAdd(program);
      setBuilderSavedNotice(null);
      setActiveSection('manual');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const evaluation = evaluateManualProgram(program, manualRequirements, profile);

    if (manualChoiceEntries.some((e) => e.programId === program.id)) {
      setManualFeedback({
        program,
        message: 'Already in your Manual Preference List.',
        evaluation,
        isDuplicate: true,
      });
      return;
    }

    setManualChoiceEntries((prev) => [
      ...prev,
      { programId: program.id, addedAt: new Date().toISOString() },
    ]);
    setManualFeedback({
      program,
      message: 'Added to your Manual Preference List.',
      evaluation,
      isDuplicate: false,
    });
  };

  const handleSaveManualRequirements = (req: ManualRequirements) => {
    setManualRequirements(req);
    if (pendingManualAdd && profile) {
      const target = pendingManualAdd;
      setPendingManualAdd(null);
      const evaluation = evaluateManualProgram(target, req, profile);
      if (!manualChoiceEntries.some((e) => e.programId === target.id)) {
        setManualChoiceEntries((prev) => [
          ...prev,
          { programId: target.id, addedAt: new Date().toISOString() },
        ]);
      }
      setBuilderSavedNotice(
        `Requirements saved & added ${target.shortName} — ${target.branchName} to your Manual Preference List. (${evaluation.headline})`
      );
      setManualFeedback({
        program: target,
        message: 'Added to your Manual Preference List.',
        evaluation,
        isDuplicate: false,
      });
    } else {
      setBuilderSavedNotice(
        'Requirements saved! Every college you add from the College Predictor will now be evaluated live against these preferences.'
      );
    }
  };

  const handleRemoveManualChoice = (id: string) => {
    setManualChoiceEntries((prev) => prev.filter((item) => item.programId !== id));
  };

  const handleReorderManualChoices = (nextPrograms: PredictedProgram[]) => {
    setManualChoiceEntries((prev) => {
      const byId = new Map(prev.map((e) => [e.programId, e]));
      return nextPrograms.map(
        (p) =>
          byId.get(p.id) ?? {
            programId: p.id,
            addedAt: new Date().toISOString(),
          }
      );
    });
  };

  const handleClearManualChoices = () => {
    setManualChoiceEntries([]);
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
        manualCount={manualPreferenceChoices.length}
        profile={profile}
        onOpenProfile={() => setShowProfileModal(true)}
        onGoHome={() => setShowLanding(true)}
      />

      <main className="flex-1">
        {activeSection === 'predictor' && (
          <PredictorDashboard
            profile={profile}
            programs={predictedPrograms}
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
            compareIds={compareSelections}
            onToggleCompare={handleToggleCompareSelection}
            onBookCounselling={openStandardBooking}
            onSyncGeneratedList={(strategy, items) =>
              setSyncedGeneratedList({ strategy, items })
            }
          />
        )}

        {activeSection === 'manual' && (
          <ManualPreferenceBuilderPage
            profile={profile}
            requirements={manualRequirements}
            manualChoices={manualPreferenceChoices}
            allPrograms={predictedPrograms}
            pendingProgram={pendingManualAdd}
            justSavedMessage={builderSavedNotice}
            onDismissSavedMessage={() => setBuilderSavedNotice(null)}
            onSaveRequirements={handleSaveManualRequirements}
            onAddProgram={handleAddToManualPreference}
            onRemoveProgram={handleRemoveManualChoice}
            onReorderPrograms={handleReorderManualChoices}
            onClearList={handleClearManualChoices}
            onGoToPredictor={() => handleNavigate('predictor')}
            onSubmitForExpertReview={() => {
              setBookingContext({
                topic: 'Manual Preference List Review',
                manualListCount: manualPreferenceChoices.length,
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
            onAddProgram={handleAddCompareSelection}
            onRemoveProgram={handleRemoveCompareSelection}
            onClearAll={handleClearCompareSelections}
            onBackToPredictor={() => handleNavigate('predictor')}
            onBookCounselling={openStandardBooking}
          />
        )}

        {activeSection === 'videos' && (
          <VideoGuidesPage
            profile={profile}
            passUnlocked={passUnlocked}
            onTogglePassUnlocked={setPassUnlocked}
            onGoToPredictor={() => handleNavigate('predictor')}
            onGoToPreferenceGenerator={() => handleNavigate('preference')}
            onGoToManualBuilder={() => handleNavigate('manual')}
          />
        )}

        {activeSection === 'counselling' && (
          <CounsellingSection
            profile={profile}
            generatedList={syncedGeneratedList}
            manualPrograms={manualPrograms}
            allPrograms={predictedPrograms}
            onOpenBookingModal={openStandardBooking}
          />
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

      {/* College Detail Modal */}
      {detailProgramState && (
        <CollegeDetailModal
          program={
            predictedPrograms.find((p) => p.id === detailProgramState.program.id) ??
            detailProgramState.program
          }
          profile={profile}
          initialTab={detailProgramState.tab}
          isInManualList={manualIds.includes(detailProgramState.program.id)}
          onAddToManualPreference={handleAddToManualPreference}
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

