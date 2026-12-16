"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ApplicationSuccessModal from "../ApplicationSuccessModal";
import { careersFetch, rememberCandidateKey } from "@/lib/careersKey";
const sidebarFooterImage = "/career-submit-resume-assets/image copy 3.png";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock3,
  Edit3,
  FileCheck,
  FileText,
  GraduationCap,
  Globe,
  Home,
  Link as LinkIcon,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Target,
  TrendingUp,
  Trophy,
  User,
  UserCheck,
  Users,
} from "lucide-react";

/* =========================================================
   ASSETS
   ========================================================= */

const asset = (file: string) => `/separated-assets/${file}`;

const assets = {
  headerLeaf: "/assets/logo-moksha-seva.png",
  headerBanner: "/career-submit-resume-assets/image copy 6.png",
  sidebarTop: "/career-submit-resume-assets/image copy 6.png",
  sidebarFooter: sidebarFooterImage,
  profile: "/career-submit-resume-assets/profile.png",
};

const DESIGN_WIDTH = 1500;
const DESIGN_HEIGHT = 900;

/* =========================================================
   DATA
   ========================================================= */

const brandHeader = {
  title: "Moksha Sewa",
  tagline: "Dignity • Compassion • Service for a Conscious Tomorrow",
};

const job = {
  title: "Web Developer",
  company: "Moksha Sewa",
  brand: "Moksha Sewa",
};

const candidateProfile = {
  name: "Candidate Profile",
  phone: null as string | null,
  email: null as string | null,
  linkedin: null as string | null,
};

const aiMatchScore = 72;

const jobSummary = {
  company: "Namo Gange Wellness Pvt. Ltd.",
  location: "Delhi NCR",
  type: "Full Time",
  experience: "3 – 6 Years",
  education: "Graduate (MBA/PGDM Preferred)",
};

const looksGoodItems = [
  "Personal details completed",
  "Work experience and skills added",
  "Education and salary details provided",
  "Availability and location preferences updated",
  "CV uploaded",
];

/* =========================================================
   PROGRESS STEPS
   ========================================================= */

function ProgressSteps() {
  const steps = [
    { label: "Upload CV", done: true },
    { label: "AI Analysis", done: true },
    { label: "Fill Application", done: true },
    { label: "Review & Submit", active: true },
  ];

  return (
    <div className="career-steps relative mx-auto w-full">
      <div className="absolute left-[12.5%] right-[12.5%] top-[14px] h-[2px] bg-[#d9e0e7]" />
      <div className="absolute left-[12.5%] right-[12.5%] top-[14px] h-[2px] bg-[#8b6a3e]" />

      <div className="relative grid grid-cols-4">
        {steps.map((step, index) => (
          <div key={step.label} className="flex flex-col items-center">
            <div
              className={[
                "grid h-[28px] w-[28px] place-items-center rounded-full text-[12px] font-semibold",
                step.done || step.active
                  ? "bg-[#8b6a3e] text-white"
                  : "bg-[#e1e8ee] text-[#17395f]",
              ].join(" ")}
            >
              {step.done ? (
                <Check className="h-[16px] w-[16px]" strokeWidth={3} />
              ) : (
                index + 1
              )}
            </div>

            <span className="mt-[4px] whitespace-nowrap text-[12px] font-semibold text-[#17395f]">
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================================
   SECTION TITLE
   ========================================================= */

function SectionTitle({
  icon: Icon,
  title,
  onEdit,
}: {
  icon: React.ElementType;
  title: string;
  onEdit?: () => void;
}) {
  return (
    <div className="flex md:h-[38px] max-md:min-h-11 max-md:py-2 items-center justify-between rounded-t-[8px] border border-b-0 border-[#eadcc8] bg-[linear-gradient(90deg,#fffaf2,#fff8ed)] px-[14px]">
      <div className="flex items-center gap-[8px]">
        <Icon className="h-[20px] w-[20px] text-[#8b6a3e]" strokeWidth={2.4} />
        <h2 className="text-[17px] font-semibold text-[#8b6a3e]">{title}</h2>
      </div>
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="flex items-center gap-[4px] text-[12.5px] font-semibold text-[#8b6a3e] hover:text-[#5a3e2b]"
        >
          <Edit3 className="h-[13px] w-[13px]" />
          Edit
        </button>
      )}
    </div>
  );
}

/* =========================================================
   CANDIDATE PROFILE
   ========================================================= */

function CandidateProfile({ candidateData }: { candidateData?: any }) {
  const [photoSrc, setPhotoSrc] = useState<string | null>(candidateData?.image || null);
  const name = candidateData?.candidateName || candidateProfile.name;
  const email = candidateData?.email || candidateProfile.email;
  const phone = candidateData?.phone || candidateProfile.phone;
  const linkedin = candidateData?.linkedin || candidateProfile.linkedin;
  const designation =
    candidateData?.currentDesignation ||
    candidateData?.fullProfile?.currentDesignation ||
    candidateData?.jobDetails?.title ||
    null;

  return (
    <div className="rounded-[8px] border border-[#dce8e0] bg-white flex flex-col justify-between">
      <SectionTitle icon={User} title="Candidate Profile" />

      <div className="grid grid-cols-[105px_1fr] max-md:grid-cols-1 gap-[12px] px-[14px] py-[8px]">
        <div className="relative h-[122px] overflow-hidden rounded-[6px] border border-[#d8e3dc] bg-[#8d97a5]">
          {photoSrc ? (
            <Image
              src={photoSrc}
              alt={name}
              fill
              className="object-cover object-center"
              onError={() => setPhotoSrc(null)}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#fff8ed] text-[#8b6a3e]">
              <User className="h-[48px] w-[48px] text-[#8b6a3e]" />
              <span className="mt-[2px] text-[10px] font-semibold text-[#18395d]">No Photo</span>
            </div>
          )}
        </div>

        <div>
          <h3 className="text-[18.5px] font-semibold text-[#123963]">
            {name}
          </h3>
          {designation && (
            <p className="mt-[1px] text-[13.5px] font-semibold text-[#1a4a7a]">
              {designation}
            </p>
          )}

          <div className="mt-[6px] space-y-[4px] font-semibold text-[#284766]">
            {phone && (
              <div className="flex items-center gap-[6px] text-[13px]">
                <Phone className="h-[15px] w-[15px] text-[#8b6a3e]" />
                {phone}
              </div>
            )}
            {email && (
              <div className="flex items-center gap-[6px] text-[13px]">
                <Mail className="h-[15px] w-[15px] text-[#8b6a3e]" />
                {email}
              </div>
            )}
            {linkedin && (
              <div className="flex items-center gap-[6px] text-[13px] text-[#8b6a3e]">
                <LinkIcon className="h-[15px] w-[15px] text-[#8b6a3e]" />
                {linkedin}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   ADDRESS & AVAILABILITY
   ========================================================= */

/** Notice period is a duration ("30 Days"/"Immediate"), so the joining date is derived from it rather than collected separately. */
function estimateJoiningDate(noticePeriod?: string): string | null {
  if (!noticePeriod) return null;
  if (noticePeriod.toLowerCase() === "immediate") return "Immediate";
  const days = parseInt(noticePeriod, 10);
  if (!Number.isFinite(days)) return noticePeriod;
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function AddressAvailability({ candidateData }: { candidateData?: any }) {
  const noticePeriod = candidateData?.noticePeriod;
  const rows = [
    { icon: MapPin, label: "Current Location", value: candidateData?.location },
    { icon: Target, label: "Willing to Relocate?", value: candidateData?.willingToRelocate },
    {
      icon: Clock3,
      label:
        candidateData?.employmentStatus && candidateData.employmentStatus !== "Currently Employed"
          ? "Joining Period"
          : "Notice Period",
      value: noticePeriod,
    },
    { icon: CheckCircle2, label: "Available to Join", value: estimateJoiningDate(noticePeriod) },
  ].filter((row) => row.value);

  if (rows.length === 0) return null;

  return (
    <div className="rounded-[8px] border border-[#dce8e0] bg-white flex flex-col justify-between">
      <SectionTitle icon={MapPin} title="Address & Availability" />

      <div className="px-[14px] py-[6px]">
        <div className="space-y-[3px]">
          {rows.map(({ icon: Icon, label, value }) => (
            <div key={label} className="grid grid-cols-[165px_1fr] max-md:grid-cols-1 items-center gap-[6px] py-[3px] border-b border-[#e8efeb] last:border-b-0">
              <div className="flex items-center gap-[6px] text-[12.5px] font-semibold text-[#17395f]">
                <Icon className="h-[14px] w-[14px] text-[#8b6a3e]" />
                {label}
              </div>
              <div className="text-[12.5px] font-semibold text-[#29445f]">{value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   PROFESSIONAL EXPERIENCE
   ========================================================= */

function ProfessionalExperience({ candidateData }: { candidateData?: any }) {
  const profile = candidateData?.fullProfile;
  const company = candidateData?.currentCompany || profile?.currentCompany;
  const designation = candidateData?.currentDesignation || profile?.currentDesignation;
  const totalExperience = candidateData?.totalExperience || profile?.totalExperience;
  const isNotEmployed = candidateData?.employmentStatus === "Not Currently Employed";

  const entries: { title: string; badge?: string; meta?: string }[] = [];

  if (company || designation) {
    entries.push({
      title: company || designation,
      badge: isNotEmployed ? "Previous Company" : "Current Company",
      meta: [designation, totalExperience].filter(Boolean).join(" · "),
    });
  }

  if (Array.isArray(profile?.experience)) {
    for (const line of profile.experience) {
      if (line && !entries.some((e) => e.title === line)) {
        entries.push({ title: line });
      }
    }
  }

  if (entries.length === 0) return null;

  return (
    <div className="rounded-[8px] border border-[#dce8e0] bg-white flex flex-col justify-between">
      <SectionTitle icon={BriefcaseBusiness} title="Professional Experience" />

      <div className="px-[14px] py-[8px]">
        <div className="relative space-y-[6px] pl-[14px]">
          <div className="absolute left-[4px] top-[6px] bottom-[6px] w-[2px] bg-[#d0e0d6]" />

          {entries.map((exp, idx) => (
            <div key={idx} className="relative">
              <div className="absolute -left-[14px] top-[4px] h-[9px] w-[9px] rounded-full border-[2px] border-[#8b6a3e] bg-white" />

              <div className="flex items-center gap-[6px]">
                <h4 className="text-[13.5px] font-semibold text-[#123963]">
                  {exp.title}
                </h4>
                {exp.badge && (
                  <span className="rounded-[4px] bg-[#fff8ed] px-[6px] py-[1.5px] text-[10px] font-semibold text-[#8b6a3e]">
                    {exp.badge}
                  </span>
                )}
              </div>

              {exp.meta && (
                <p className="mt-[1px] text-[12.5px] font-semibold text-[#1a4a7a]">
                  {exp.meta}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   EDUCATION
   ========================================================= */

function Education({ candidateData }: { candidateData?: any }) {
  const education: string[] = candidateData?.fullProfile?.education || [];
  if (education.length === 0) return null;

  return (
    <div className="rounded-[8px] border border-[#dce8e0] bg-white flex flex-col justify-between">
      <SectionTitle icon={GraduationCap} title="Education" />

      <div className="px-[14px] py-[6px]">
        <div className="space-y-[4px]">
          {education.map((line, idx) => (
            <div key={idx} className="flex items-start gap-[6px] border-b border-[#e8efeb] py-[4px] last:border-b-0 last:py-0">
              <GraduationCap className="mt-[2px] h-[15px] w-[15px] text-[#8b6a3e]" />
              <p className="flex-1 text-[12.5px] font-semibold text-[#123963]">{line}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   SKILLS
   ========================================================= */

function Skills({ candidateData }: { candidateData?: any }) {
  const skills: string[] = candidateData?.fullProfile?.skills || [];
  if (skills.length === 0) return null;

  return (
    <div className="rounded-[8px] border border-[#dce8e0] bg-white flex flex-col justify-between">
      <SectionTitle icon={Target} title="Skills" />

      <div className="px-[14px] py-[8px]">
        <div className="flex flex-wrap gap-[6px]">
          {skills.map((skill) => (
            <span
              key={skill}
              className="rounded-[6px] border border-[#eadcc8] bg-[#fff8ed] px-[10px] py-[3.5px] text-[11.5px] font-semibold text-[#1a5c3a]"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   SALARY DETAILS
   ========================================================= */

function SalaryDetails({ candidateData }: { candidateData?: any }) {
  const currentCTC = candidateData?.fullProfile?.currentCTC;
  const expectedCTC = candidateData?.expectedCTC;
  const otherBenefits = candidateData?.otherBenefits;

  if (!currentCTC && !expectedCTC && !otherBenefits) return null;

  return (
    <div className="rounded-[8px] border border-[#dce8e0] bg-white flex flex-col justify-between">
      <SectionTitle icon={TrendingUp} title="Salary Details" />

      <div className="grid grid-cols-3 gap-[10px] px-[14px] py-[8px]">
        <div>
          <div className="text-[11.5px] font-semibold text-[#58708c]">Current CTC</div>
          <div className="mt-[2px] text-[13.5px] font-semibold text-[#123963]">
            {currentCTC || "Not mentioned in CV"}
          </div>
        </div>

        <div>
          <div className="text-[11.5px] font-semibold text-[#58708c]">Expected CTC</div>
          <div className="mt-[2px] text-[13.5px] font-semibold text-[#123963]">
            {expectedCTC || "Not specified"}
          </div>
        </div>

        <div>
          <div className="text-[11.5px] font-semibold text-[#58708c]">Other Benefits</div>
          <div className="mt-[2px] text-[11.5px] font-semibold text-[#29445f]">
            {otherBenefits || "Not specified"}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   ADDITIONAL INFORMATION
   ========================================================= */

function AdditionalInformation({ candidateData }: { candidateData?: any }) {
  const profile = candidateData?.fullProfile;
  const languages: string[] = profile?.languages || [];
  const achievements: string[] = profile?.achievements || [];

  if (!profile) return null;

  return (
    <div className="rounded-[8px] border border-[#dce8e0] bg-white flex flex-col justify-between">
      <SectionTitle icon={FileText} title="Additional Information" />

      <div className="grid grid-cols-2 gap-[10px] px-[14px] py-[8px]">
        <div>
          <div className="text-[11.5px] font-semibold text-[#58708c]">Languages Known</div>
          <div className="mt-[2px] text-[11.5px] font-semibold text-[#29445f]">
            {languages.length > 0 ? languages.join(", ") : "Not mentioned in CV"}
          </div>
        </div>

        <div>
          <div className="text-[11.5px] font-semibold text-[#58708c]">Relevant Achievements</div>
          <div className="mt-[2px] text-[11px] leading-[1.35] text-[#29445f]">
            {achievements.length > 0 ? achievements.join(" ") : "Not mentioned in CV"}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   RIGHT SIDEBAR
   ========================================================= */

function SidebarFooter() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[175px] overflow-hidden">
      <Image
        src={assets.sidebarFooter}
        alt=""
        fill
        sizes="36vw"
        className="object-cover object-top"
      />
    </div>
  );
}

function AIMatchScoreCard({ candidateData }: { candidateData?: any }) {
  const score = candidateData?.score ?? aiMatchScore;
  const matchTitle = score >= 70 ? "Strong Match!" : score >= 50 ? "Good Match!" : "Application Under Review";

  return (
    <div className="rounded-[8px] border border-[#dce8e0] bg-white p-[12px] shadow-sm">
      <h3 className="text-[16px] font-semibold text-[#123963]">Your AI Match Score</h3>

      <div className="mt-[6px] grid grid-cols-[82px_1fr] items-center gap-[10px]">
        <div className="relative grid aspect-square place-items-center rounded-full" style={{ background: `conic-gradient(#8b6a3e ${score * 3.6}deg,#d7e4dd ${score * 3.6}deg 360deg)` }}>
          <div className="absolute inset-[7px] rounded-full bg-white" />
          <div className="relative z-10 text-center">
            <div className="text-[23px] font-semibold leading-none text-[#123963]">
              {score}%
            </div>
            <div className="mt-[2px] text-[9.5px] font-semibold text-[#123963]">
              Match Score
            </div>
          </div>
        </div>

        <div className="rounded-[6px] bg-[#fff8ed] px-[9px] py-[6px]">
          <h4 className="text-[15px] font-semibold text-[#11813e]">{matchTitle}</h4>
          <p className="mt-[2px] text-[12px] leading-[1.25] text-[#284f3f]">
            {candidateData?.summary || "Your profile matches key requirements for this position."}
          </p>

          <button className="mt-[4px] flex items-center gap-[5px] text-[12px] font-semibold text-[#8b6a3e]">
            View Detailed Analysis
            <ArrowRight className="h-[13px] w-[13px]" />
          </button>
        </div>
      </div>
    </div>
  );
}

function JobSummaryCard({ candidateData }: { candidateData?: any }) {
  const details = candidateData?.jobDetails || {};
  const rows = [
    { icon: Building2, value: details.company || jobSummary.company },
    { icon: MapPin, value: details.location || jobSummary.location },
    { icon: BriefcaseBusiness, value: details.type || jobSummary.type },
    { icon: TrendingUp, value: details.experience || jobSummary.experience },
    { icon: GraduationCap, value: details.education || jobSummary.education },
  ];

  return (
    <div className="rounded-[8px] border border-[#dce8e0] bg-white p-[12px] shadow-sm">
      <h3 className="text-[16px] font-semibold text-[#123963]">Job Summary</h3>

      <div className="mt-[8px] space-y-[7px]">
        {rows.map(({ icon: Icon, value }, idx) => (
          <div key={idx} className="flex items-center gap-[8px]">
            <Icon className="h-[16px] w-[16px] text-[#8b6a3e]" />
            <span className="text-[12.5px] font-semibold text-[#29445f]">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LooksGoodCard() {
  return (
    <div className="rounded-[8px] border border-[#dce8e0] bg-white p-[12px] shadow-sm">
      <div className="flex items-center gap-[8px]">
        <div className="grid h-[26px] w-[26px] place-items-center rounded-full bg-[#fff8ed]">
          <Check className="h-[16px] w-[16px] text-[#8b6a3e]" strokeWidth={3} />
        </div>
        <h3 className="text-[17.5px] font-semibold text-[#123963]">Looks Good!</h3>
      </div>

      <p className="mt-[3px] text-[13px] font-semibold text-[#58708c]">
        You&apos;re almost ready to submit your application.
      </p>

      <div className="mt-[10px] space-y-[6px]">
        {looksGoodItems.map((item) => (
          <div key={item} className="flex items-center gap-[8px]">
            <CheckCircle2 className="h-[18px] w-[18px] shrink-0 fill-[#14a451] text-white" />
            <span className="text-[13.5px] font-semibold text-[#29445f]">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SubmitCard({
  onSubmit,
  isSubmitting,
  error,
}: {
  onSubmit?: () => void;
  isSubmitting?: boolean;
  error?: string | null;
}) {
  return (
    <div className="rounded-[8px] border border-[#dce8e0] bg-white p-[12px] shadow-sm">
      <button
        type="button"
        onClick={onSubmit}
        disabled={isSubmitting}
        className="flex w-full items-center justify-center gap-[8px] rounded-[6px] bg-[#8b6a3e] px-[14px] py-[10px] text-[16px] font-semibold text-white shadow-sm transition-colors hover:bg-[#5a3e2b] disabled:cursor-not-allowed disabled:bg-[#8fae9d]"
      >
        {isSubmitting ? "Submitting…" : "Submit Application"}
        {!isSubmitting && <ArrowRight className="h-[17px] w-[17px]" />}
      </button>

      {error ? (
        <p className="mt-[6px] text-center text-[12px] font-semibold text-[#d92027]">
          {error}
        </p>
      ) : (
        <div className="mt-[6px] flex items-center justify-center gap-[6px] text-[11px] font-semibold text-[#58708c]">
          <ShieldCheck className="h-[14px] w-[14px] text-[#8b6a3e]" />
          Your data is secure and encrypted
        </div>
      )}
    </div>
  );
}

function RightSidebar({
  onClose,
  onSubmit,
  candidateData,
  isSubmitting,
  submitError,
}: {
  onClose?: () => void;
  onSubmit?: () => void;
  candidateData?: any;
  isSubmitting?: boolean;
  submitError?: string | null;
}) {
  return (
    <aside className="relative flex h-full min-h-0 flex-col overflow-hidden border-l border-[#e4ebe5] bg-[linear-gradient(180deg,#f8fcf9,#eef8f1)] pl-[28px] pr-[32px] pb-[16px] pt-[8px]">
      <SidebarFooter />

      <div className="relative z-10 flex shrink-0 items-start justify-end">
        <button
          type="button"
          onClick={onClose}
          className="mt-[4px] flex h-[30px] items-center gap-[6px] rounded-[4px] bg-[#8b6a3e] px-[9px] text-[10px] font-semibold text-white hover:bg-[#5a3e2b] transition-colors"
        >
          <Home className="h-[13px] w-[13px]" />
          Back to Website
        </button>
      </div>

      <div className="relative z-10 mt-[4px] space-y-[8px] flex-1 min-h-0">
        <AIMatchScoreCard candidateData={candidateData} />
        <JobSummaryCard candidateData={candidateData} />
        <LooksGoodCard />
        <SubmitCard onSubmit={onSubmit} isSubmitting={isSubmitting} error={submitError} />
      </div>
    </aside>
  );
}

/* =========================================================
   MAIN CONTENT
   ========================================================= */

function ReviewSubmitContent({
  onClose,
  onBack,
  onSubmit,
  candidateData,
  isSubmitting,
  submitError,
}: {
  onClose?: () => void;
  onBack?: () => void;
  onSubmit?: () => void;
  candidateData?: any;
  isSubmitting?: boolean;
  submitError?: string | null;
}) {
  return (
    <div
      className="career-panels relative grid h-full w-full overflow-hidden bg-white text-[#10243f]"
      style={{
        width: `${DESIGN_WIDTH}px`,
        gridTemplateColumns: "64% 36%",
      }}
    >
      {/* LEFT */}
      <section className="relative flex h-full min-h-0 flex-col justify-between overflow-y-auto px-[32px] pb-[16px] pt-[10px]">
        {/* HEADER */}
        <div className="flex shrink-0 items-center gap-[8px]">
          <Image
            src={assets.headerLeaf}
            alt=""
            width={82}
            height={92}
            priority
            className="h-[40px] w-[37px] shrink-0 object-contain"
          />

          <div className="min-w-0">
            <div className="truncate text-[22px] font-semibold leading-[1] text-[#103f31]">
              {brandHeader.title}
            </div>
            <div className="mt-[2px] truncate text-[11.5px] font-semibold leading-[1.05] text-[#2d6f62]">
              {brandHeader.tagline}
            </div>
          </div>
        </div>

        {/* TITLE */}
        <div className="mt-[4px] shrink-0">
          {onBack || onClose ? (
            <button
              type="button"
              onClick={onBack ?? onClose}
              className="flex w-fit items-center gap-[5px] text-[13px] font-semibold text-[#8b6a3e] hover:text-[#d92027] transition-colors"
            >
              <ArrowLeft className="h-[14px] w-[14px]" />
              Preview
            </button>
          ) : (
            <Link
              href="/careers"
              className="flex w-fit items-center gap-[5px] text-[13px] font-semibold text-[#8b6a3e] hover:text-[#d92027] transition-colors"
            >
              <ArrowLeft className="h-[14px] w-[14px]" />
              Preview
            </Link>
          )}

          <h1 className="mt-[3px] text-[25px] font-semibold leading-none tracking-[-0.02em] text-[#123963]">
            {candidateData?.jobDetails?.title || job.title}
          </h1>

          <div className="mt-[3px] flex items-center gap-[10px] text-[14px] font-semibold text-[#1c4b78]">
            <span>{candidateData?.jobDetails?.company || job.company}</span>
            {candidateData?.jobDetails?.brand && candidateData.jobDetails.brand !== (candidateData?.jobDetails?.company || job.company) && (
              <>
                <span className="h-[14px] w-px bg-[#c8d3dc]" />
                <span>{candidateData.jobDetails.brand}</span>
              </>
            )}
          </div>
        </div>

        {/* STEPS & LEAF BANNER ROW */}
        <div className="mt-[4px] shrink-0 flex items-center justify-between gap-[12px]">
          <div className="flex-1 min-w-0">
            <ProgressSteps />
          </div>

          <div className="relative h-[95px] w-[320px] max-md:hidden shrink-0 -mt-[20px] mr-0">
            <Image
              src={assets.headerBanner}
              alt="Header Banner"
              fill
              priority
              className="object-contain object-right"
            />
          </div>
        </div>

        {/* REVIEW HEADING */}
        <div className="my-[4px] shrink-0">
          <h2 className="text-[22px] font-semibold text-[#123963]">
            Review Your Application
          </h2>
          <p className="mt-[1px] text-[12.5px] font-semibold text-[#58708c]">
            Please review your details below before submitting.
          </p>
        </div>

        {/* REVIEW SECTIONS */}
        <div className="grid min-h-0 flex-1 grid-cols-2 gap-[8px] overflow-y-auto pb-[10px]">
          <div className="flex flex-col gap-[8px]">
            <CandidateProfile candidateData={candidateData} />
            <ProfessionalExperience candidateData={candidateData} />
            <SalaryDetails candidateData={candidateData} />
          </div>
          <div className="flex flex-col gap-[8px]">
            <AddressAvailability candidateData={candidateData} />
            <div className="flex flex-col gap-[8px]">
              <Education candidateData={candidateData} />
              <Skills candidateData={candidateData} />
            </div>
            <AdditionalInformation candidateData={candidateData} />
          </div>
        </div>
      </section>

      {/* RIGHT */}
      <RightSidebar
        onClose={onClose}
        onSubmit={onSubmit}
        candidateData={candidateData}
        isSubmitting={isSubmitting}
        submitError={submitError}
      />
    </div>
  );
}

/* =========================================================
   MODAL
   ========================================================= */

export function ReviewSubmitModal({
  isOpen,
  onClose,
  onBack,
  candidateData,
}: {
  isOpen: boolean;
  onClose: () => void;
  /** Returns to the application form; falls back to closing when not supplied. */
  onBack?: () => void;
  candidateData?: any;
}) {
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [submittedAppDetails, setSubmittedAppDetails] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    const nameVal = (candidateData?.candidateName || candidateData?.name || "").trim();
    const emailVal = (candidateData?.email || "").trim();
    const phoneVal = (candidateData?.verifiedPhone || candidateData?.phone || "").trim();

    if (!nameVal || nameVal === "Candidate Profile" || !emailVal || !emailVal.includes("@") || !phoneVal) {
      setSubmitError("Please complete candidate Name, Email, and Phone before submitting.");
      setIsSubmitting(false);
      return;
    }

    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

    try {
      let candidateId = candidateData?.candidateId;
      let jobId = candidateData?.jobId || "web-developer";
      let cvAnalysisId = candidateData?.analysisId;

      // Ensure a draft application exists
      let targetAppId = candidateData?.applicationId;

      if (!targetAppId) {
        const createRes = await careersFetch(`${apiBase}/careers/applications`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            candidateId,
            jobId,
            cvAnalysisId,
            candidateData: {
              name: nameVal,
              email: emailVal,
              phone: phoneVal,
              verifiedPhone: candidateData?.verifiedPhone,
              location: candidateData?.location,
              currentCompany: candidateData?.currentCompany,
              currentDesignation: candidateData?.currentDesignation,
              totalExperience: candidateData?.totalExperience,
              noticePeriod: candidateData?.noticePeriod,
              expectedCTC: candidateData?.expectedCTC,
            },
            whyInterested: candidateData?.summary || "Interested in joining Moksha Sewa team.",
          }),
        });

        const createJson = await createRes.json();
        if (createRes.ok && createJson.success) {
          rememberCandidateKey(createJson.data.candidateKey);
          targetAppId = createJson.data.applicationId || createJson.data._id;
        } else {
          setSubmitError(createJson.message || "Could not start your application. Please try again.");
          return;
        }
      }

      const submitRes = await careersFetch(`${apiBase}/careers/applications/${targetAppId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateData: {
            name: candidateData?.candidateName || candidateData?.name,
            email: candidateData?.email,
            phone: candidateData?.phone,
            verifiedPhone: candidateData?.verifiedPhone,
            currentCompany: candidateData?.currentCompany || candidateData?.fullProfile?.currentCompany,
            currentDesignation: candidateData?.currentDesignation || candidateData?.fullProfile?.currentDesignation,
            totalExperience: candidateData?.totalExperience || candidateData?.fullProfile?.totalExperience,
            noticePeriod: candidateData?.noticePeriod,
            expectedCTC: candidateData?.expectedCTC,
            // The form stores this as "Yes"/"No" for display, but the backend's
            // CandidateProfile schema is a real Boolean — sending the string as-is
            // throws a Mongoose CastError and fails the whole submission.
            willingToRelocate:
              candidateData?.willingToRelocate === true ||
              candidateData?.willingToRelocate === "Yes",
            photo: typeof candidateData?.image === "string" && !candidateData.image.startsWith("blob:")
              ? candidateData.image
              : undefined,
            location: candidateData?.location,
          },
          whyInterested: candidateData?.whyInterested || candidateData?.summary || "",
        }),
      });

      const submitJson = await submitRes.json();

      // A non-2xx or { success: false } response is a real failure — never paper over
      // it with a fake success screen, or the candidate will think they applied when
      // they didn't.
      if (!submitRes.ok || !submitJson.success) {
        setSubmitError(
          submitJson.message || "Something went wrong while submitting your application. Please try again."
        );
        return;
      }

      const resData = submitJson.data;

      setSubmittedAppDetails({
        id: resData.applicationId,
        candidateName: candidateData?.candidateName || "Candidate",
        position: candidateData?.jobDetails?.title || job.title,
        submittedOn: new Date(resData.submittedAt || Date.now()).toLocaleString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        aiMatchScore: candidateData?.score ?? 72,
      });

      setShowSuccessModal(true);
    } catch (err) {
      console.error("Submit Application error:", err);
      setSubmitError("We couldn't reach the server. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const anyOpen = isOpen || showSuccessModal;
    if (anyOpen) lockScroll();
    return () => {
      if (anyOpen) unlockScroll();
    };
  }, [isOpen, showSuccessModal]);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center p-2 overflow-hidden">
        <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-[5px]" />

        <div
          className="career-sheet relative max-h-[96vh] overflow-hidden rounded-[16px] bg-[#fbfcf9] shadow-[0_30px_90px_rgba(0,0,0,0.28)]"
          style={{
            width: "min(96vw, 1440px, calc(96vh * 1500 / 900))",
            aspectRatio: "1500 / 900",
          }}
        >
          <div className="relative h-full w-full overflow-hidden">
            <div
              className="left-0 top-0 overflow-hidden bg-[#fbfcf9]"
              style={{
                width: `${DESIGN_WIDTH}px`,
                height: `${DESIGN_HEIGHT}px`,
                transform: `scale(calc(min(96vw, 1440px, calc(96vh * 1500 / 900)) / ${DESIGN_WIDTH}px))`,
                transformOrigin: "top left",
              }}
            >
              <ReviewSubmitContent
                onClose={onClose}
                onBack={onBack}
                onSubmit={handleSubmit}
                candidateData={candidateData}
                isSubmitting={isSubmitting}
                submitError={submitError}
              />
            </div>
          </div>
        </div>
      </div>

      <ApplicationSuccessModal
        isOpen={showSuccessModal}
        applicationData={submittedAppDetails}
        onClose={() => {
          setShowSuccessModal(false);
          onClose();
        }}
      />
    </>
  );
}

/* =========================================================
   PAGE
   ========================================================= */

import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";

export default function ReviewSubmitPage() {
  const [open, setOpen] = useState(true);

  return (
    <div>
      <Topbar />
      <Navbar />
      <main className="min-h-screen bg-white">
        {!open && (
          <div className="flex min-h-screen items-center justify-center">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-[8px] bg-[#8b6a3e] px-6 py-3 text-sm font-semibold text-white"
            >
              Open Review & Submit
            </button>
          </div>
        )}

        <ReviewSubmitModal isOpen={open} onClose={() => setOpen(false)} />
      </main>
      <Footer />
    </div>
  );
}
