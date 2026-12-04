import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  ListChecks,
  Lock,
  Pause,
  Play,
  PlayCircle,
  ShieldCheck,
  SlidersHorizontal,
  Unlock,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { StudentProfile } from '../types/college';

type VideoCategory =
  | 'All Videos'
  | 'JoSAA & CSAB'
  | 'Documents & Certificates'
  | 'State Counselling (JAC / UPTAC / MHT-CET)'
  | 'Choice Filling Strategy';

interface VideoChapter {
  timeLabel: string;
  seconds: number;
  title: string;
  caption: string;
}

interface VideoGuide {
  id: string;
  number: number;
  title: string;
  category: Exclude<VideoCategory, 'All Videos'>;
  thumbnailBadge: string;
  durationLabel: string;
  durationSeconds: number;
  mentor: string;
  isFreePreview: boolean;
  summary: string;
  chapters: VideoChapter[];
  takeaways: string[];
  checklistItems: string[];
}

interface VideoGuidesPageProps {
  profile: StudentProfile;
  passUnlocked: boolean;
  onTogglePassUnlocked: (next: boolean) => void;
  onGoToPredictor: () => void;
  onGoToPreferenceGenerator: () => void;
  onGoToManualBuilder: () => void;
}

const FILTER_TABS: VideoCategory[] = [
  'All Videos',
  'JoSAA & CSAB',
  'Documents & Certificates',
  'State Counselling (JAC / UPTAC / MHT-CET)',
  'Choice Filling Strategy',
];

const VIDEO_GUIDES: VideoGuide[] = [
  {
    id: 'josaa-step-by-step',
    number: 1,
    title:
      'Complete JoSAA Counselling Process Step-by-Step (Registration to Seat Acceptance)',
    category: 'JoSAA & CSAB',
    thumbnailBadge: 'JoSAA Process',
    durationLabel: '14:20',
    durationSeconds: 860,
    mentor: 'Alok Sir · PW JEE Mentor',
    isFreePreview: true,
    summary:
      'Walk through every official JoSAA stage—from portal registration and mock seat allocation to document verification, fee payment, and final reporting.',
    chapters: [
      {
        timeLabel: '00:00',
        seconds: 0,
        title: 'Registration & Profile Confirmation',
        caption:
          'Verify your JEE Main / Advanced credentials, gender pool, and state of eligibility before locking choices.',
      },
      {
        timeLabel: '03:45',
        seconds: 225,
        title: 'Mock Seat Allocations 1 & 2',
        caption:
          'Use Mock Allocation feedback to spot unrealistic top choices and tighten your target band before final lock.',
      },
      {
        timeLabel: '07:50',
        seconds: 470,
        title: 'Seat Allotment & Online Reporting',
        caption:
          'Choose Freeze, Float, or Slide, upload required documents, and pay the Seat Acceptance Fee before deadline.',
      },
      {
        timeLabel: '11:30',
        seconds: 690,
        title: 'Responding to Document Queries',
        caption:
          'Monitor your JoSAA portal daily to resolve any verification officer discrepancy within the 24-hour window.',
      },
    ],
    takeaways: [
      'State of Eligibility depends on where you passed Class 12—not your permanent home address.',
      'Mock Allocations are advisory indicators; always refine and save your final list before auto-lock.',
      'Failure to pay the Seat Acceptance Fee and upload documents in your allotted round cancels your seat.',
      'Check the JoSAA query tab every 6 hours after uploading documents until verification shows Accepted.',
    ],
    checklistItems: [
      'Confirm JEE Main Application Number, DOB, Category & State of Eligibility (Class 12 board state)',
      'Fill maximum realistic choices in strict order of true preference',
      'Review Mock Round 1 & Mock Round 2 results and adjust safety branches',
      'Upload scanned PDFs within size limits and pay Seat Acceptance Fee before round deadline',
      'Respond promptly to any Document Verification Officer (DVO) query on portal',
    ],
  },
  {
    id: 'mandatory-documents',
    number: 2,
    title:
      'Mandatory Documents & Certificate Checklist (OBC-NCL, EWS, Gap & Medical Format)',
    category: 'Documents & Certificates',
    thumbnailBadge: 'Document Process',
    durationLabel: '11:45',
    durationSeconds: 705,
    mentor: 'Priya Ma\'am · PW Counselling Lead',
    isFreePreview: true,
    summary:
      'Avoid last-minute seat rejection by preparing valid JoSAA-format certificates, date-compliant OBC-NCL/EWS renewals, medical forms, and gap affidavits.',
    chapters: [
      {
        timeLabel: '00:00',
        seconds: 0,
        title: 'Core Academic & Identity Documents',
        caption:
          'Class 10 marksheet (DOB proof), Class 12 marksheet, JEE scorecard, and Aadhaar/photo ID requirements.',
      },
      {
        timeLabel: '03:20',
        seconds: 200,
        title: 'OBC-NCL & GEN-EWS Cut-Off Date Rule',
        caption:
          'Ensure central-format certificates are issued on or after April 1 of the current admission year.',
      },
      {
        timeLabel: '06:55',
        seconds: 415,
        title: 'Medical Fitness Certificate Format',
        caption:
          'Get JoSAA Annexure-7 signed and stamped by a registered medical practitioner with registration number.',
      },
      {
        timeLabel: '09:30',
        seconds: 570,
        title: 'Gap Certificate & Bank Passbook Proof',
        caption:
          'Prepare a non-judicial stamp gap affidavit for droppers plus cancelled cheque for refund processing.',
      },
    ],
    takeaways: [
      'State-format OBC/EWS certificates are routinely rejected—always use the Central Government JoSAA format.',
      'OBC-NCL and GEN-EWS certificates must be issued on or after the April 1 cut-off specified in JoSAA brochure.',
      'Medical Certificate must follow official JoSAA Annexure-7 with doctor registration number and seal.',
      'Keep clear, readable single-PDF scans (under 500 KB) ready before Round 1 begins.',
    ],
    checklistItems: [
      'Class 10 Marksheet / Passing Certificate (Date of Birth verification)',
      'Class 12 Marksheet & Admit Card / Passing Certificate',
      'JEE Main / JEE Advanced Admit Card & Rank Card',
      'OBC-NCL / GEN-EWS Central Format Certificate issued on/after April 1 (if applicable)',
      'SC / ST / PwD / UDID Certificate in prescribed Central format (if applicable)',
      'JoSAA Annexure-7 Medical Certificate signed with Doctor Reg. No. & stamp',
      'Cancelled cheque / bank passbook front page + Gap Affidavit (for droppers)',
    ],
  },
  {
    id: 'freeze-float-slide',
    number: 3,
    title:
      'Freeze, Float & Slide Rules Explained — How to Avoid Losing Your Seat & Fee',
    category: 'JoSAA & CSAB',
    thumbnailBadge: 'Seat Acceptance Rules',
    durationLabel: '12:40',
    durationSeconds: 760,
    mentor: 'Rohan Sir · IIT Delhi Alumni',
    isFreePreview: false,
    summary:
      'Master willingness options (Freeze, Float, Slide), withdrawal deadlines before the final round, and how fee forfeiture happens if you miss reporting.',
    chapters: [
      {
        timeLabel: '00:00',
        seconds: 0,
        title: 'Freeze vs Float vs Slide Core Logic',
        caption:
          'Understand when to lock your current seat, upgrade across institutes, or upgrade within the same college.',
      },
      {
        timeLabel: '04:10',
        seconds: 250,
        title: 'Upgrading Safely Without Losing Current Seat',
        caption:
          'Float and Slide only move you upward in your preference list—your existing seat stays protected.',
      },
      {
        timeLabel: '08:05',
        seconds: 485,
        title: 'IIT vs NIT+ Withdrawal Deadlines',
        caption:
          'Know the exact round cut-off to withdraw from JoSAA if you plan to accept a state/private seat or CSAB.',
      },
    ],
    takeaways: [
      'Choosing Float keeps your current seat safe while considering higher-numbered choices across ALL institutes.',
      'Choosing Slide locks your allotted college and considers only higher-ranked branches inside that SAME college.',
      'You can switch from Float to Slide or Freeze in subsequent rounds—never the reverse once Frozen.',
      'Withdraw before the notified pre-final round deadline to protect your Seat Acceptance Fee refund.',
    ],
    checklistItems: [
      'Double-check whether higher choices above your allotted seat are genuinely preferred before selecting Float',
      'Use Slide only when you are sure about the institute and want a better branch inside it',
      'Never leave Willingness unselected after paying the Seat Acceptance Fee',
      'Mark IIT & NIT+ withdrawal deadline dates on your calendar before Round 5/6',
    ],
  },
  {
    id: 'choice-filling-demo',
    number: 4,
    title:
      'How to Build a Zero-Mistake Choice Filling Preference Order (Live Demo)',
    category: 'Choice Filling Strategy',
    thumbnailBadge: 'Choice Order Demo',
    durationLabel: '16:15',
    durationSeconds: 975,
    mentor: 'Vikram Sir · Senior JoSAA Expert',
    isFreePreview: false,
    summary:
      'Live walkthrough showing how to structure Dream, Target, and Safe choices so downward allotment never traps you in a lower-preference branch.',
    chapters: [
      {
        timeLabel: '00:00',
        seconds: 0,
        title: 'The Golden Top-Down Preference Rule',
        caption:
          'Always place what you want MOST at #1—never order choices by previous-year closing rank alone.',
      },
      {
        timeLabel: '05:15',
        seconds: 315,
        title: 'Balancing College Brand vs Branch Priority',
        caption:
          'Structured framework for deciding between Top NIT Core branches vs Tier-2 NIT/IIIT CSE.',
      },
      {
        timeLabel: '10:40',
        seconds: 640,
        title: 'Avoiding Choice Traps & Dead-End Options',
        caption:
          'Why placing an unwanted 5-year dual degree or remote branch above a preferred B.Tech causes regret.',
      },
    ],
    takeaways: [
      'Never fill a branch you would not attend—JoSAA allocates the highest available choice on your list.',
      'Structure your sheet in 3 bands: 15% Dream/Reach, 55% Realistic Target, 30% Safe Backup.',
      'Verify Home State (HS) vs Other State (OS) quota impact before ranking NITs.',
      'Keep 60–100 well-ordered choices rather than only 8–10 narrow options.',
    ],
    checklistItems: [
      'Decide your personal priority first: Branch First, College First, or Balanced',
      'Audit top 20 choices to ensure every higher item beats every lower item in genuine preference',
      'Remove any campus or 5-year course you are unwilling to join',
      'Cross-verify final sequence using PW Manual Preference Builder alerts',
    ],
  },
  {
    id: 'state-counselling-masterclass',
    number: 5,
    title:
      'State Counselling Masterclass: JAC Delhi, UPTAC & MHT-CET Cutoffs & Domicile Rules',
    category: 'State Counselling (JAC / UPTAC / MHT-CET)',
    thumbnailBadge: 'State Counselling',
    durationLabel: '18:05',
    durationSeconds: 1085,
    mentor: 'Ananya Ma\'am · State Quota Advisor',
    isFreePreview: false,
    summary:
      'Unlock high-value state engineering seats at DTU, NSUT, IIIT-D, IET Lucknow, COEP & VJTI alongside JoSAA without missing overlapping deadlines.',
    chapters: [
      {
        timeLabel: '00:00',
        seconds: 0,
        title: 'JAC Delhi (DTU, NSUT, IIIT-D, IGDTUW)',
        caption:
          '85% Delhi Region quota vs 15% Outside Delhi cutoffs, bonus points for IIIT-Delhi, and spot round strategy.',
      },
      {
        timeLabel: '06:20',
        seconds: 380,
        title: 'UPTAC (AKTU) JEE Main Counselling',
        caption:
          'How IET Lucknow, KNIT Sultanpur, and BIET Jhansi allot seats via JEE Main AIR and UP domicile rules.',
      },
      {
        timeLabel: '12:10',
        seconds: 730,
        title: 'MHT-CET All India (AI) JEE Quota',
        caption:
          'Using JEE Main score for All India seats in COEP, VJTI, SPIT, and PICT without MHT-CET score.',
      },
    ],
    takeaways: [
      'JAC Delhi uses Class 12 school location in NCT Delhi for the massive 85% Home Region quota.',
      'Out-of-state students can apply to MHT-CET All India (AI) quota colleges directly using JEE Main rank.',
      'Apply to state portals independently—JoSAA registration does NOT enroll you in JAC Delhi or UPTAC.',
      'Track refund rules across state portals so you can safely parallel-apply while awaiting JoSAA Round 6.',
    ],
    checklistItems: [
      'Check separate registration dates for JAC Delhi, UPTAC, and Maharashtra CAP (AI Quota)',
      'Verify Class 12 school state vs domicile certificate requirements per state portal',
      'Keep JEE Main rank card + category documents ready for state verification windows',
      'Compare state top options (DTU/NSUT/COEP/IET) against your JoSAA Round 6 backup',
    ],
  },
  {
    id: 'csab-special-round',
    number: 6,
    title:
      'CSAB Special Round Strategy: Getting NIT/IIIT at 50k–1.5L Rank',
    category: 'JoSAA & CSAB',
    thumbnailBadge: 'CSAB Special Round',
    durationLabel: '15:30',
    durationSeconds: 930,
    mentor: 'Karan Sir · NIT Trichy Alumni',
    isFreePreview: false,
    summary:
      'How CSAB Special Rounds convert vacant JoSAA seats into dramatic CRL-based rank jumps for NITs, IIITs, and top GFTIs between 50,000 and 1,50,000 AIR.',
    chapters: [
      {
        timeLabel: '00:00',
        seconds: 0,
        title: 'CRL Rank Rule & Eligibility in CSAB',
        caption:
          'Why CSAB converts reserved category cutoffs to CRL ranks and how your existing JoSAA seat behaves.',
      },
      {
        timeLabel: '05:10',
        seconds: 310,
        title: 'Analyzing the Vacant Seat Matrix',
        caption:
          'Why seats appear in Special Round 1 even in top NITs/IIITs and how to read historical CSAB extensions.',
      },
      {
        timeLabel: '10:25',
        seconds: 625,
        title: 'Choice Ordering & Fee Adjustment Rules',
        caption:
          'Only list choices STRICTLY better than your retained JoSAA seat to prevent unwanted automatic downgrades.',
      },
    ],
    takeaways: [
      'CSAB Special Rounds evaluate ALL seats using your JEE Main CRL (Common Rank List), even with category reservation.',
      'If you already hold a JoSAA seat, ONLY put higher-preference options in CSAB—otherwise your JoSAA seat gets replaced.',
      'Special Round 2 regularly opens mid-tier NITs, IIITs, and PEC/BIT Mesra/IIEST seats at 50k–1.5L CRL.',
      'JoSAA Partial Admission Fee (PAF) adjusts automatically toward CSAB Special Round enrollment.',
    ],
    checklistItems: [
      'Check your JEE Main CRL rank (not category rank) against past CSAB Special Round 1 & 2 cutoffs',
      'Download the official CSAB Vacant Seat Matrix as soon as it is published after JoSAA Round 6',
      'List ONLY options better than your retained JoSAA seat when filling CSAB choices',
      'Pay the CSAB Special Round Enrollment Fee within the 48-hour window',
    ],
  },
];

const formatTime = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const VideoThumbnailSvg: React.FC<{ guide: VideoGuide; locked: boolean }> = ({
  guide,
  locked,
}) => {
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-[#0B2254] select-none">
      {/* Custom 16:9 Vector Graphic per Video */}
      <svg
        viewBox="0 0 400 225"
        className="w-full h-full block"
        role="img"
        aria-label={`${guide.title} thumbnail`}
      >
        <defs>
          <linearGradient id={`bg-${guide.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#081A42" />
            <stop offset="55%" stopColor="#0F2D6B" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <pattern
            id={`grid-${guide.id}`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect width="400" height="225" fill={`url(#bg-${guide.id})`} />
        <rect width="400" height="225" fill={`url(#grid-${guide.id})`} />

        {/* Subtle Top-Right Glow Circle */}
        <circle cx="350" cy="35" r="78" fill="rgba(56, 189, 248, 0.14)" />

        {/* Video 1: JoSAA Flowchart 1 -> 2 -> 3 */}
        {guide.id === 'josaa-step-by-step' && (
          <g transform="translate(212, 34)">
            <rect
              x="0"
              y="0"
              width="168"
              height="148"
              rx="12"
              fill="rgba(255,255,255,0.08)"
              stroke="rgba(147,197,253,0.35)"
              strokeWidth="1"
            />
            {/* Step 1 */}
            <rect x="14" y="16" width="140" height="30" rx="7" fill="#FFFFFF" />
            <circle cx="31" cy="31" r="10" fill="#1D4ED8" />
            <text x="31" y="35" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800">
              1
            </text>
            <text x="48" y="34.5" fill="#0F172A" fontSize="10" fontWeight="700">
              Register &amp; Profile
            </text>

            <path d="M84 47 V56" stroke="#93C5FD" strokeWidth="1.8" strokeLinecap="round" />
            <polygon points="80,54 88,54 84,59" fill="#93C5FD" />

            {/* Step 2 */}
            <rect x="14" y="60" width="140" height="30" rx="7" fill="#EFF6FF" />
            <circle cx="31" cy="75" r="10" fill="#0284C7" />
            <text x="31" y="79" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800">
              2
            </text>
            <text x="48" y="78.5" fill="#0F172A" fontSize="10" fontWeight="700">
              Choice Filling
            </text>

            <path d="M84 91 V100" stroke="#93C5FD" strokeWidth="1.8" strokeLinecap="round" />
            <polygon points="80,98 88,98 84,103" fill="#93C5FD" />

            {/* Step 3 */}
            <rect x="14" y="104" width="140" height="30" rx="7" fill="#ECFDF5" />
            <circle cx="31" cy="119" r="10" fill="#059669" />
            <text x="31" y="123" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800">
              3
            </text>
            <text x="48" y="122.5" fill="#064E3B" fontSize="10" fontWeight="700">
              Seat Acceptance
            </text>
          </g>
        )}

        {/* Video 2: Verified Document Checklist Graphic */}
        {guide.id === 'mandatory-documents' && (
          <g transform="translate(222, 28)">
            <rect
              x="0"
              y="10"
              width="148"
              height="148"
              rx="12"
              fill="#FFFFFF"
              stroke="rgba(147,197,253,0.5)"
              strokeWidth="1.5"
            />
            {/* Clipboard Clip */}
            <rect x="46" y="2" width="56" height="16" rx="5" fill="#1D4ED8" />
            <circle cx="74" cy="10" r="3" fill="#FFFFFF" />

            {/* Checklist Rows */}
            {[
              { y: 34, label: 'OBC-NCL / EWS' },
              { y: 62, label: '10th & 12th Docs' },
              { y: 90, label: 'Medical Format' },
              { y: 118, label: 'Gap Affidavit' },
            ].map((row) => (
              <g key={row.label}>
                <rect
                  x="14"
                  y={row.y}
                  width="120"
                  height="21"
                  rx="5"
                  fill="#F8FAFC"
                  stroke="#E2E8F0"
                />
                <circle cx="26" cy={row.y + 10.5} r="6" fill="#059669" />
                <path
                  d={`M23.2 ${row.y + 10.5} L25.2 ${row.y + 12.6} L29 ${row.y + 8.4}`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text x="38" y={row.y + 14} fill="#0F172A" fontSize="9.5" fontWeight="700">
                  {row.label}
                </text>
              </g>
            ))}

            {/* Verified Seal */}
            <circle cx="136" cy="24" r="14" fill="#059669" stroke="#FFFFFF" strokeWidth="2" />
            <path
              d="M130 24 L134 28 L142 20"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Video 3: Freeze / Float / Slide Decision Graphic */}
        {guide.id === 'freeze-float-slide' && (
          <g transform="translate(216, 34)">
            <rect
              x="0"
              y="0"
              width="162"
              height="148"
              rx="12"
              fill="rgba(255,255,255,0.08)"
              stroke="rgba(147,197,253,0.35)"
            />
            <rect x="14" y="16" width="134" height="32" rx="7" fill="#ECFDF5" />
            <text x="26" y="36" fill="#065F46" fontSize="11" fontWeight="800">
              FREEZE · Lock Seat
            </text>
            <rect x="14" y="58" width="134" height="32" rx="7" fill="#EFF6FF" />
            <text x="26" y="78" fill="#1E40AF" fontSize="11" fontWeight="800">
              FLOAT · Any Upgrade ↗
            </text>
            <rect x="14" y="100" width="134" height="32" rx="7" fill="#FFFBEB" />
            <text x="26" y="120" fill="#92400E" fontSize="11" fontWeight="800">
              SLIDE · Same College ↑
            </text>
          </g>
        )}

        {/* Video 4: Ranked Preference Order Graphic */}
        {guide.id === 'choice-filling-demo' && (
          <g transform="translate(216, 32)">
            <rect
              x="0"
              y="0"
              width="162"
              height="152"
              rx="12"
              fill="#FFFFFF"
              stroke="rgba(147,197,253,0.45)"
            />
            <text x="14" y="22" fill="#1D4ED8" fontSize="9.5" fontWeight="800">
              PREFERENCE ORDER
            </text>
            {[
              { y: 32, num: '#1', text: 'Dream Branch', bg: '#EFF6FF', tag: '#1D4ED8' },
              { y: 69, num: '#2', text: 'Target NIT CSE', bg: '#ECFDF5', tag: '#059669' },
              { y: 106, num: '#3', text: 'Safe Backup', bg: '#F8FAFC', tag: '#334155' },
            ].map((item) => (
              <g key={item.num}>
                <rect x="12" y={item.y} width="138" height="29" rx="6" fill={item.bg} stroke="#E2E8F0" />
                <rect x="18" y={item.y + 6} width="22" height="17" rx="4" fill={item.tag} />
                <text x="29" y={item.y + 18} textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800">
                  {item.num}
                </text>
                <text x="48" y={item.y + 18} fill="#0F172A" fontSize="10" fontWeight="700">
                  {item.text}
                </text>
              </g>
            ))}
          </g>
        )}

        {/* Video 5: State Counselling Nodes */}
        {guide.id === 'state-counselling-masterclass' && (
          <g transform="translate(214, 34)">
            <rect
              x="0"
              y="0"
              width="164"
              height="148"
              rx="12"
              fill="rgba(255,255,255,0.08)"
              stroke="rgba(147,197,253,0.35)"
            />
            <line x1="52" y1="45" x2="114" y2="74" stroke="#38BDF8" strokeWidth="1.8" strokeDasharray="3 2" />
            <line x1="114" y1="74" x2="56" y2="112" stroke="#38BDF8" strokeWidth="1.8" strokeDasharray="3 2" />
            <rect x="14" y="18" width="96" height="32" rx="8" fill="#FFFFFF" />
            <text x="24" y="38" fill="#0F172A" fontSize="10" fontWeight="800">
              JAC Delhi · 85%
            </text>
            <rect x="54" y="60" width="96" height="32" rx="8" fill="#EFF6FF" />
            <text x="64" y="80" fill="#1E40AF" fontSize="10" fontWeight="800">
              UPTAC · AKTU
            </text>
            <rect x="14" y="102" width="108" height="32" rx="8" fill="#ECFDF5" />
            <text x="24" y="122" fill="#065F46" fontSize="10" fontWeight="800">
              MHT-CET · AI Quota
            </text>
          </g>
        )}

        {/* Video 6: CSAB Rank Extension Curve */}
        {guide.id === 'csab-special-round' && (
          <g transform="translate(214, 34)">
            <rect
              x="0"
              y="0"
              width="164"
              height="148"
              rx="12"
              fill="rgba(255,255,255,0.08)"
              stroke="rgba(147,197,253,0.35)"
            />
            <text x="16" y="26" fill="#BAE6FD" fontSize="9.5" fontWeight="800">
              SPECIAL ROUND WINDOW
            </text>
            <path
              d="M20 116 C52 108, 78 78, 144 46"
              fill="none"
              stroke="#34D399"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="20" cy="116" r="5" fill="#FFFFFF" stroke="#34D399" strokeWidth="2.5" />
            <circle cx="84" cy="80" r="5" fill="#FFFFFF" stroke="#34D399" strokeWidth="2.5" />
            <circle cx="144" cy="46" r="5.5" fill="#34D399" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="14" y="124" width="136" height="16" rx="4" fill="rgba(255,255,255,0.12)" />
            <text x="82" y="135" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="700">
              50,000 → 1,50,000 CRL
            </text>
          </g>
        )}

        {/* Left Column Bold Topic Typography inside Thumbnail */}
        <g transform="translate(20, 22)">
          <rect
            x="0"
            y="0"
            width={Math.max(106, guide.thumbnailBadge.length * 7.2 + 20)}
            height="22"
            rx="6"
            fill={guide.isFreePreview ? '#059669' : '#1E40AF'}
          />
          <text
            x="10"
            y="14.5"
            fill="#FFFFFF"
            fontSize="10"
            fontWeight="800"
          >
            {guide.thumbnailBadge}
          </text>

          <text x="0" y="54" fill="#93C5FD" fontSize="11" fontWeight="800">
            PW VIDEO GUIDE 0{guide.number}
          </text>

          <foreignObject x="0" y="64" width="180" height="106">
            <div
              style={{
                color: '#FFFFFF',
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontWeight: 800,
                fontSize: '15px',
                lineHeight: 1.28,
              }}
            >
              {guide.title.split('(')[0].trim()}
            </div>
          </foreignObject>
        </g>
      </svg>

      {/* Duration Badge (bottom-right) */}
      <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md bg-slate-950/85 text-white font-mono tabular-nums text-xs font-bold border border-white/15">
        {guide.durationLabel}
      </span>

      {/* Center Play / Lock Overlay */}
      <div className="absolute inset-0 bg-slate-950/10 group-hover:bg-slate-950/25 transition-colors flex items-center justify-center">
        {locked ? (
          <div className="w-12 h-12 rounded-full bg-slate-950/80 border border-white/25 text-white flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <Lock className="w-5 h-5 text-amber-300" />
          </div>
        ) : (
          <div className="w-13 h-13 rounded-full bg-white/95 text-blue-700 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <Play className="w-6 h-6 fill-blue-700 ml-0.5" />
          </div>
        )}
      </div>
    </div>
  );
};

export const VideoGuidesPage: React.FC<VideoGuidesPageProps> = ({
  profile,
  passUnlocked,
  onTogglePassUnlocked,
  onGoToPredictor,
  onGoToPreferenceGenerator,
  onGoToManualBuilder,
}) => {
  const [activeCategory, setActiveCategory] =
    useState<VideoCategory>('All Videos');
  const [activeVideo, setActiveVideo] = useState<VideoGuide | null>(null);
  const [lockedModalGuide, setLockedModalGuide] = useState<VideoGuide | null>(
    null
  );

  // Video player modal interactive state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<'1x' | '1.25x' | '1.5x'>(
    '1x'
  );
  const [isMuted, setIsMuted] = useState(false);

  const filteredVideos = useMemo(() => {
    if (activeCategory === 'All Videos') return VIDEO_GUIDES;
    return VIDEO_GUIDES.filter((v) => v.category === activeCategory);
  }, [activeCategory]);

  // Simulated playback timer when modal video is playing
  useEffect(() => {
    if (!activeVideo || !isPlaying) return;
    const speedNum =
      playbackSpeed === '1.5x' ? 1.5 : playbackSpeed === '1.25x' ? 1.25 : 1;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + speedNum >= activeVideo.durationSeconds) {
          setIsPlaying(false);
          return activeVideo.durationSeconds;
        }
        return prev + speedNum;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeVideo, isPlaying, playbackSpeed]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveVideo(null);
        setLockedModalGuide(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleCardClick = (guide: VideoGuide) => {
    const unlocked = guide.isFreePreview || passUnlocked;
    if (unlocked) {
      setActiveVideo(guide);
      setCurrentTime(0);
      setIsPlaying(true);
    } else {
      setLockedModalGuide(guide);
    }
  };

  const handleDownloadChecklist = (guide: VideoGuide) => {
    const content = [
      `PW JEE College Predictor — Mentor Guide Checklist`,
      `==================================================`,
      `Guide: ${guide.title}`,
      `Mentor: ${guide.mentor}`,
      `Category: ${guide.category}`,
      `Student Profile: ${profile.fullName} (AIR ${profile.jeeMainRank.toLocaleString(
        'en-IN'
      )}, ${profile.category}, ${profile.domicileState})`,
      ``,
      `KEY TAKEAWAYS:`,
      ...guide.takeaways.map((t, i) => `${i + 1}. ${t}`),
      ``,
      `ACTION CHECKLIST:`,
      ...guide.checklistItems.map((c) => `[ ] ${c}`),
      ``,
      `Note: Always cross-check official JoSAA / CSAB / state portal schedules.`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PW-Checklist-${guide.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const activeChapter = useMemo(() => {
    if (!activeVideo) return null;
    let current = activeVideo.chapters[0];
    for (const ch of activeVideo.chapters) {
      if (currentTime >= ch.seconds) {
        current = ch;
      }
    }
    return current;
  }, [activeVideo, currentTime]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-7">
        {/* 1. Top Bundle Banner & Pass Demo Mode Toggle */}
        <section className="rounded-2xl bg-gradient-to-br from-[#0B2254] via-[#102E6E] to-[#1D4ED8] text-white p-6 sm:p-8 shadow-md space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5 text-sm font-bold text-sky-200">
                <Award className="w-4 h-4 text-sky-300 shrink-0" />
                <span>PW All-in-One Counselling Pass · ₹299</span>
                <span aria-hidden="true">·</span>
                <span className="text-white">
                  {passUnlocked
                    ? 'Unlocked Mode Active (All 6 Guides)'
                    : '2 Free Previews Available'}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
                PW Mentor Counselling Video Guides
              </h1>
              <p className="text-base sm:text-[17px] text-blue-100 leading-relaxed">
                Step-by-step expert video masterclasses for JoSAA, CSAB,
                documents, choice filling, and state counsellings—included in the{' '}
                <strong className="text-white">PW Counselling Pass (₹299)</strong>{' '}
                alongside the Automatic Preference Generator and Manual
                Preference Builder.
              </p>

              {/* Included Bundle Tools Quick Links */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm font-semibold text-blue-100">
                <button
                  type="button"
                  onClick={onGoToPreferenceGenerator}
                  className="inline-flex items-center gap-1.5 text-white hover:text-sky-200 underline underline-offset-4 cursor-pointer"
                >
                  <ListChecks className="w-4 h-4 text-sky-300" />
                  <span>Auto Preference Generator</span>
                </button>
                <button
                  type="button"
                  onClick={onGoToManualBuilder}
                  className="inline-flex items-center gap-1.5 text-white hover:text-sky-200 underline underline-offset-4 cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4 text-sky-300" />
                  <span>Manual Preference Builder</span>
                </button>
                <span className="inline-flex items-center gap-1.5 text-sky-200">
                  <PlayCircle className="w-4 h-4 text-sky-300" />
                  <span>6 Exclusive Mentor Video Guides</span>
                </span>
              </div>
            </div>

            {/* Demo State Toggle: Preview Locked Mode vs Unlocked Pass Mode */}
            <div className="bg-slate-950/35 border border-white/20 rounded-2xl p-4 space-y-2.5 shrink-0 lg:w-[340px]">
              <p className="text-xs font-bold text-sky-200">
                Pass Preview Mode Toggle
              </p>
              <div
                className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950/45 border border-white/15"
                role="group"
                aria-label="Counselling Pass Preview Mode"
              >
                <button
                  type="button"
                  onClick={() => onTogglePassUnlocked(false)}
                  className={`px-3 py-2 rounded-lg text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    !passUnlocked
                      ? 'bg-white text-[#0B2254] shadow-xs'
                      : 'text-blue-100 hover:text-white'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Locked Mode</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTogglePassUnlocked(true)}
                  className={`px-3 py-2 rounded-lg text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    passUnlocked
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'text-blue-100 hover:text-white'
                  }`}
                >
                  <Unlock className="w-3.5 h-3.5 shrink-0" />
                  <span>Unlocked Pass</span>
                </button>
              </div>
              <p className="text-xs text-blue-100/90 leading-snug">
                {passUnlocked
                  ? 'All 6 mentor video guides and checklists are unlocked for viewing.'
                  : 'Previewing student view before purchase: Videos 1–2 are Free Preview; 3–6 show the ₹299 Pass lock.'}
              </p>
            </div>
          </div>
        </section>

        {/* 2. Category Filter Tabs */}
        <section aria-label="Video Guide Categories" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {FILTER_TABS.map((cat) => {
                const active = activeCategory === cat;
                const count =
                  cat === 'All Videos'
                    ? VIDEO_GUIDES.length
                    : VIDEO_GUIDES.filter((v) => v.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                      active
                        ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                        : 'bg-white text-[#1E293B] border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded-full ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 text-[#334155]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onGoToPredictor}
              className="text-sm font-bold text-blue-700 hover:underline cursor-pointer whitespace-nowrap"
            >
              ← Back to College Results
            </button>
          </div>

          {/* 3. Responsive 3-Column Video Card Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVideos.map((guide) => {
              const isUnlocked = guide.isFreePreview || passUnlocked;

              return (
                <motion.article
                  key={guide.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:border-blue-300 hover:shadow-md transition-all flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => handleCardClick(guide)}
                    className="text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <VideoThumbnailSvg guide={guide} locked={!isUnlocked} />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {guide.isFreePreview ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-50 text-emerald-900 border border-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            Free Preview
                          </span>
                        ) : isUnlocked ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200">
                            <Unlock className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                            Unlocked in Pass
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-amber-50 text-amber-950 border border-amber-300">
                            <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            Included in ₹299 Pass
                          </span>
                        )}

                        <span className="text-xs font-semibold text-[#334155] inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-blue-700" />
                          {guide.durationLabel}
                        </span>
                      </div>

                      <h2 className="font-display text-lg font-bold text-[#0F172A] leading-snug group-hover:text-blue-700 transition-colors">
                        {guide.title}
                      </h2>

                      <p className="text-sm text-[#334155] leading-relaxed">
                        {guide.summary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                      <span className="text-xs font-bold text-[#1E293B] truncate">
                        {guide.mentor}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleCardClick(guide)}
                        className={`px-3.5 py-2 rounded-lg text-xs sm:text-[13px] font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                          isUnlocked
                            ? 'bg-blue-700 hover:bg-blue-800 text-white'
                            : 'bg-slate-100 hover:bg-blue-50 text-[#0F172A] border border-slate-300'
                        }`}
                      >
                        {isUnlocked ? (
                          <>
                            <PlayCircle className="w-4 h-4 shrink-0" />
                            <span>Watch Guide</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            <span>Unlock ₹299 Pass</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>

        {/* 4. Interactive Video Player Modal (Unlocked Videos) */}
        {activeVideo && (
          <div
            className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="video-player-title"
            onClick={() => {
              setIsPlaying(false);
              setActiveVideo(null);
            }}
          >
            <div
              className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-white shrink-0">
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-bold text-blue-700">
                    {activeVideo.category} · {activeVideo.mentor}
                  </p>
                  <h2
                    id="video-player-title"
                    className="font-display text-lg sm:text-xl font-bold text-[#0F172A] leading-snug"
                  >
                    {activeVideo.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveVideo(null);
                  }}
                  className="p-2 rounded-lg text-[#334155] hover:text-[#0F172A] hover:bg-slate-100 cursor-pointer shrink-0"
                  aria-label="Close video player"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Player + Chapters + Takeaways */}
              <div className="p-5 sm:p-6 space-y-6 overflow-y-auto">
                {/* Interactive Simulated Player Surface */}
                <div className="rounded-xl overflow-hidden border border-slate-300 bg-[#081A42]">
                  <div className="relative aspect-video">
                    <VideoThumbnailSvg guide={activeVideo} locked={false} />

                    {/* Active Chapter Subtitle Caption Overlay */}
                    {activeChapter && (
                      <div className="absolute inset-x-4 bottom-14 sm:bottom-16 rounded-xl bg-slate-950/85 border border-white/15 px-4 py-3 text-white backdrop-blur-xs">
                        <p className="text-xs font-bold text-sky-300">
                          Now Playing · {activeChapter.timeLabel} —{' '}
                          {activeChapter.title}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-100 mt-0.5 leading-snug">
                          {activeChapter.caption}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Player Control Bar */}
                  <div className="px-4 py-3 bg-slate-950 text-white space-y-2.5">
                    <input
                      type="range"
                      min={0}
                      max={activeVideo.durationSeconds}
                      value={currentTime}
                      onChange={(e) => setCurrentTime(Number(e.target.value))}
                      aria-label="Video timeline scrubber"
                      className="w-full accent-blue-500 cursor-pointer h-1.5"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setIsPlaying((p) => !p)}
                          className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {isPlaying ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              <span>Pause</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5 fill-white" />
                              <span>Play</span>
                            </>
                          )}
                        </button>
                        <span className="font-mono tabular-nums text-xs font-semibold text-slate-200">
                          {formatTime(currentTime)} / {activeVideo.durationLabel}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setPlaybackSpeed((prev) =>
                              prev === '1x'
                                ? '1.25x'
                                : prev === '1.25x'
                                ? '1.5x'
                                : '1x'
                            )
                          }
                          className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 font-mono text-xs font-bold cursor-pointer"
                        >
                          {playbackSpeed}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsMuted((m) => !m)}
                          className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 cursor-pointer"
                          aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                        >
                          {isMuted ? (
                            <VolumeX className="w-4 h-4 text-slate-300" />
                          ) : (
                            <Volume2 className="w-4 h-4 text-white" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Chapter Timestamps + Key Takeaways Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Chapters */}
                  <div className="space-y-3">
                    <h3 className="font-display text-base font-bold text-[#0F172A]">
                      Chapter Timestamps
                    </h3>
                    <div className="space-y-2">
                      {activeVideo.chapters.map((ch) => {
                        const isCurrent = activeChapter?.timeLabel === ch.timeLabel;
                        return (
                          <button
                            key={ch.timeLabel}
                            type="button"
                            onClick={() => {
                              setCurrentTime(ch.seconds);
                              setIsPlaying(true);
                            }}
                            className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer flex items-start gap-3 ${
                              isCurrent
                                ? 'bg-blue-50 border-blue-300'
                                : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            <span className="font-mono tabular-nums text-xs font-bold px-2 py-0.5 rounded bg-blue-700 text-white shrink-0 mt-0.5">
                              {ch.timeLabel}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-[#0F172A]">
                                {ch.title}
                              </p>
                              <p className="text-xs text-[#334155] mt-0.5">
                                {ch.caption}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Key Takeaways + Downloadable Checklist */}
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <h3 className="font-display text-base font-bold text-[#0F172A]">
                        Key Takeaways
                      </h3>
                      <ul className="space-y-2.5 bg-slate-50 border border-slate-200 rounded-xl p-4">
                        {activeVideo.takeaways.map((point, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-sm font-medium text-[#1E293B] leading-relaxed"
                          >
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl bg-blue-50/80 border border-blue-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">
                          Summary &amp; Action Checklist
                        </p>
                        <p className="text-xs font-medium text-[#334155]">
                          Save all {activeVideo.checklistItems.length} action steps
                          tailored to this video.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDownloadChecklist(activeVideo)}
                        className="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold rounded-lg inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Checklist</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. Unlock Complete Counselling Pass — ₹299 Modal */}
        {lockedModalGuide && (
          <div
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="unlock-pass-title"
            onClick={() => setLockedModalGuide(null)}
          >
            <div
              className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-5 bg-gradient-to-r from-[#0B2254] to-[#1D4ED8] text-white flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-sky-200">
                    PW All-in-One Bundle
                  </p>
                  <h2
                    id="unlock-pass-title"
                    className="font-display text-xl sm:text-2xl font-bold"
                  >
                    Unlock Complete Counselling Pass — ₹299
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setLockedModalGuide(null)}
                  className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                  aria-label="Close unlock modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1">
                  <p className="text-xs font-bold text-blue-700">
                    Selected Video Guide
                  </p>
                  <p className="text-[15px] font-bold text-[#0F172A] leading-snug">
                    {lockedModalGuide.title}
                  </p>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-bold text-[#0F172A]">
                    Everything included in your ₹299 Counselling Pass:
                  </p>
                  <ul className="space-y-2.5 text-sm font-medium text-[#1E293B]">
                    <li className="flex items-start gap-2.5">
                      <ListChecks className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                      <span>
                        <strong>Automatic Preference Generator:</strong> Instant
                        Branch-First, College-First &amp; Balanced JoSAA choice
                        sheets calibrated to your rank.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <SlidersHorizontal className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                      <span>
                        <strong>Manual Preference Builder:</strong> Drag-and-drop
                        list builder with live requirement alerts and historical
                        cutoff gap analysis.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <FileCheck2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                      <span>
                        <strong>All 6 PW Mentor Video Guides &amp; Checklists:</strong>{' '}
                        Full access to Freeze/Float/Slide, Choice Filling Live
                        Demo, State Counselling, and CSAB Special Round guides.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>
                        One-time pass fee (simulated prototype preview — unlocks
                        all guides instantly).
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setLockedModalGuide(null)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-bold text-[#334155] cursor-pointer"
                  >
                    Maybe Later
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const guideToOpen = lockedModalGuide;
                      onTogglePassUnlocked(true);
                      setLockedModalGuide(null);
                      setActiveVideo(guideToOpen);
                      setCurrentTime(0);
                      setIsPlaying(true);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Unlock className="w-4 h-4" />
                    <span>Unlock Pass (₹299) &amp; Watch Now</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
};
