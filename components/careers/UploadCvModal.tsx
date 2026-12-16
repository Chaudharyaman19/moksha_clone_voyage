"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";
import {
    ArrowRight,
    BriefcaseBusiness,
    ChartNoAxesColumnIncreasing,
    CheckCircle2,
    FileUp,
    GraduationCap,
    LockKeyhole,
    MapPin,
    X,
} from "lucide-react";
import businessPersonClean from "@/app/assets/carrer/business-person-clean.png";
import leafDecoration from "@/app/assets/carrer/leaf-decoration.jpg";
import { careersFetch, rememberCandidateKey } from "@/lib/careersKey";

type Job = {
    _id?: string;
    id?: string;
    slug?: string;
    title?: string;
    department?: string;
    description?: string;
    location?: string;
    type?: string;
    experience?: string;
    company?: string;
    brand?: string;
    // Sourced from the backend Job model so the modal shows this job's real copy
    // instead of the Sales Manager sample below.
    responsibilities?: string[];
    requirements?: string[];
    preferredQualifications?: string[];
    skills?: string[];
    education?: string;
    eligibilityThreshold?: number;
};

const DESIGN_WIDTH = 1360;
const DESIGN_HEIGHT = 860;
const MODAL_WIDTH = "min(88vw, 1180px, calc(86vh * 1360 / 860))";

// Cycled under the spinner so a multi-second analysis reads as progress, not a freeze.
const ANALYSIS_STEPS = [
    "Reading your CV…",
    "Extracting skills & experience…",
    "Matching against this role…",
    "Scoring your profile…",
];

// CV upload rules — kept in step with the backend's uploadCv middleware.
const ALLOWED_CV_EXTENSIONS = ["pdf", "doc", "docx"];
const ALLOWED_CV_ACCEPT = [
    ".pdf",
    ".doc",
    ".docx",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
].join(",");
const MAX_CV_BYTES = 5 * 1024 * 1024;

/**
 * CVs often carry the name in block capitals ("ROHIT KUMAR"), which reads as shouting
 * in the UI. Split camelCase / separators, then title-case only when the whole string
 * is uppercase so names like "McDonald" survive untouched.
 */
const prettifyName = (raw?: string | null): string => {
    if (!raw) return "";
    const spaced = raw
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
        .replace(/[._-]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    if (!spaced || spaced !== spaced.toUpperCase()) return spaced;
    return spaced
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(" ");
};

/** First few evidence strings of one breakdown dimension as a single line. */
const joinNote = (items?: unknown): string =>
    Array.isArray(items)
        ? items
              .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
              .slice(0, 3)
              .join(", ")
        : "";

const formatBytes = (bytes: number) =>
    bytes < 1024 * 1024
        ? `${Math.max(1, Math.round(bytes / 1024))} KB`
        : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

/** Returns null when the file is acceptable, otherwise the reason to show. */
const validateCvFile = (file: File): string | null => {
    const extension = file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase() : "";
    if (!ALLOWED_CV_EXTENSIONS.includes(extension)) {
        return `${extension ? `.${extension}` : "That"} file type is not allowed. Upload a PDF, DOC or DOCX.`;
    }
    if (file.size === 0) return "That file is empty. Please choose another CV.";
    if (file.size > MAX_CV_BYTES) {
        return `That file is ${formatBytes(file.size)}. Maximum allowed size is 5 MB.`;
    }
    return null;
};

const jobCopy = {
    title: "Web Developer",
    company: "Moksha Sewa",
    brand: "Moksha Sewa",
    opportunity:
        "Be a part of Moksha Sewa and contribute to a sustainable, healthier and more conscious tomorrow. Support our core mission, connect with partner organizations, and build impactful solutions.",
};

const fallbackResponsibilities: string[] = [];

const fallbackApplyCriteria: string[] = [];

function MetaItem({
    icon: Icon,
    children,
    last = false,
    size = 27,
    wrap = false,
}: {
    icon: React.ElementType;
    children: React.ReactNode;
    last?: boolean;
    size?: number;
    /** Long copy (education) wraps inside the chip; short chips stay on one line. */
    wrap?: boolean;
}) {
    return (
        <div
            className={[
                "flex shrink-0 items-center gap-[11px] pr-[15px]",
                last ? "" : "border-r border-[#d8dfdf]",
            ].join(" ")}
        >
            <Icon size={size} className="shrink-0 text-[#8b6a3e]" strokeWidth={2} />
            <span
                className={[
                    "font-bold leading-tight text-[#173047]",
                    // Education copy is long enough to need a smaller size to stay at
                    // two lines, so the whole meta row keeps to a single line.
                    wrap ? "max-w-[240px] whitespace-normal text-[14px]" : "whitespace-nowrap text-[16px]",
                ].join(" ")}
            >
                {children}
            </span>
        </div>
    );
}

function LeafIcon({ className = "h-[24px] w-[24px]" }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <defs>
                <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#d8c39f" />
                    <stop offset="45%" stopColor="#8b6a3e" />
                    <stop offset="100%" stopColor="#5a3e2b" />
                </linearGradient>
            </defs>
            {/* Stem */}
            <path
                d="M22 23 C24 25 26 27 28 29"
                stroke="#5a3e2b"
                strokeWidth="2.5"
                strokeLinecap="round"
            />
            {/* Leaf Body */}
            <path
                d="M5 5 C 3 17, 13 26, 23 23 C 26 13, 17 3, 5 5 Z"
                fill="url(#leafGrad)"
            />
            {/* Center Vein */}
            <path
                d="M6 6 C 11 13, 17 19, 23 23"
                stroke="#fff8ed"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.9"
            />
        </svg>
    );
}

function LeafHeading({ title }: { title: string }) {
    return (
        <div className="flex items-center gap-2.5">
            <LeafIcon className="h-[30px] w-[30px] shrink-0" />
            <h3 className="text-[22px] font-semibold leading-none text-[#8b6a3e]">{title}</h3>
        </div>
    );
}

function InfoSection({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section>
            <LeafHeading title={title} />
            <div className="ml-[35px] mt-[5px] text-[19px] leading-[1.4] text-[#21354b]">
                {children}
            </div>
        </section>
    );
}

function UploadBox({ onFile, analysisError }: { onFile: (file: File | null) => void; analysisError?: string }) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [fileName, setFileName] = useState("");
    const [fileSize, setFileSize] = useState("");
    const [fileError, setError] = useState("");
    const error = fileError || analysisError || "";
    const [isDragging, setIsDragging] = useState(false);

    const chooseFile = () => inputRef.current?.click();

    // Single gate for both the file picker and drag & drop — `accept` alone only
    // filters the picker's default view, it does not reject anything.
    const acceptFiles = (files: FileList | null) => {
        const file = files?.[0];
        if (!file) return;

        const problem = validateCvFile(file);
        if (problem) {
            setError(problem);
            setFileName("");
            setFileSize("");
            onFile(null);
            return;
        }

        setError("");
        setFileName(file.name);
        setFileSize(formatBytes(file.size));
        onFile(file);
    };

    return (
        <div
            onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(event) => {
                event.preventDefault();
                setIsDragging(false);
                acceptFiles(event.dataTransfer.files);
            }}
            className={`rounded-[12px] border border-dashed px-[18px] py-[10px] text-center transition-colors ${error
                    ? "border-[#e0a49c] bg-[#fdf5f4]"
                    : isDragging
                        ? "border-[#8b6a3e] bg-[#fff8ed]"
                        : "border-[#9bc7b1] bg-white/45"
                }`}
        >
            <input
                ref={inputRef}
                type="file"
                accept={ALLOWED_CV_ACCEPT}
                className="hidden"
                onChange={(event) => {
                    acceptFiles(event.target.files);
                    // Let the same file be picked again after a rejection.
                    event.target.value = "";
                }}
            />

            <FileUp
                className={`mx-auto h-[44px] w-[44px] ${error ? "text-[#c0705f]" : "text-[#8b6a3e]"}`}
                strokeWidth={2.3}
            />
            <h3 className="mt-[5px] text-[20px] font-medium leading-none text-[#152840]">
                Upload Your CV
            </h3>

            {/* One fixed-height slot for all three states, so the panel never reflows. */}
            <div className="mt-[6px] flex h-[42px] items-center justify-center">
                {error ? (
                    <p className="text-[15px] font-medium leading-[1.3] text-[#b23b2e]">{error}</p>
                ) : fileName ? (
                    <p className="w-full text-[15px] font-medium leading-[1.3] text-[#8b6a3e]">
                        <span className="mx-auto block max-w-[300px] truncate font-semibold">{fileName}</span>
                        {fileSize} · Ready to analyze
                    </p>
                ) : (
                    <p className="text-[16px] font-medium leading-[1.3] text-[#42546b]">
                        Drag &amp; drop your file here or click to browse
                        <br />
                        PDF, DOC or DOCX (Max 5 MB)
                    </p>
                )}
            </div>

            <button
                type="button"
                onClick={chooseFile}
                className="mt-[8px] h-[44px] w-[240px] max-md:max-w-full rounded-[7px] bg-[linear-gradient(180deg,#8b6a3e,#5a3e2b)] text-[18px] font-semibold text-white shadow-[0_5px_10px_rgba(0,84,51,0.18)]"
            >
                {fileName ? "Change File" : "Choose File"}
            </button>
        </div>
    );
}

export type CandidateAnalysisData = {
    candidateName: string;
    firstName: string;
    email?: string | null;
    phone?: string | null;
    /** Every number the CV listed, so the OTP step can offer each of them. */
    phones?: string[];
    /** The number the WhatsApp OTP was actually verified against. */
    verifiedPhone?: string | null;
    linkedin?: string | null;
    image?: string | null;
    cvFile?: File | null;
    cvName: string;
    cvSize: string;
    cvUrl?: string | null;
    score: number;
    summary?: string;
    requirementsMet?: string[];
    jobDetails?: {
        title?: string;
        company?: string;
        brand?: string;
        location?: string;
        type?: string;
        experience?: string;
        education?: string;
    };
    breakdown?: {
        relevantExperience: number;
        educationalQualification: number;
        keySkills: number;
        roleFit: number;
        industryExperience: number;
        locationPreference: number;
    };
    /** One-line, CV-derived detail shown under each breakdown score, keyed by the breakdown title. */
    breakdownNotes?: Record<string, string>;
    /** Evidence strings backing the industryExperience score, for display in "Key Details from CV". */
    industryExperienceEvidence?: string[];
    /** Backend ids, so later steps can patch this same candidate record. */
    candidateId?: string;
    jobId?: string;
    analysisId?: string;
    fullProfile?: any;
};

export default function UploadCvModal({
    job,
    onClose,
    onAnalyze,
}: {
    job?: Job;
    onClose?: () => void;
    onAnalyze?: (data: CandidateAnalysisData) => void;
}) {
    const [file, setFile] = useState<File | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisError, setAnalysisError] = useState("");

    useEffect(() => {
        lockScroll();
        return () => unlockScroll();
    }, []);

    // The modal body is a fixed DESIGN_WIDTH x DESIGN_HEIGHT canvas that gets scaled
    // down to whatever width the shell resolves to. CSS cannot divide a length by a
    // length, so the ratio is measured here instead of computed in `calc()`.
    const shellRef = useRef<HTMLDivElement>(null);
    const [canvasScale, setCanvasScale] = useState<number | null>(null);

    useEffect(() => {
        const shell = shellRef.current;
        if (!shell) return;

        const measure = () => setCanvasScale(shell.clientWidth / DESIGN_WIDTH);
        measure();

        const observer = new ResizeObserver(measure);
        observer.observe(shell);
        return () => observer.disconnect();
    }, []);

    // Advance the status line while the analysis runs. Elapsed time is tracked rather
    // than a step index so each run restarts from its own start time, and the copy
    // settles on the last step instead of looping back to "Reading your CV…".
    const [analysisElapsed, setAnalysisElapsed] = useState(0);
    useEffect(() => {
        if (!isAnalyzing) return;
        const startedAt = Date.now();
        const id = setInterval(() => setAnalysisElapsed(Date.now() - startedAt), 300);
        return () => clearInterval(id);
    }, [isAnalyzing]);

    const analysisStep = isAnalyzing
        ? Math.min(Math.floor(analysisElapsed / 1800), ANALYSIS_STEPS.length - 1)
        : 0;

    const title = job?.title?.includes("Domastic")
        ? jobCopy.title
        : job?.title || jobCopy.title;

    if (!job) return null;

    // Every block below prefers this job's own record and only falls back to the
    // sample copy when the backend did not supply that field.
    const pickList = (value: string[] | undefined, fallback: string[]): string[] => {
        const cleaned = (value ?? []).map((item) => item?.trim()).filter(Boolean) as string[];
        return cleaned.length > 0 ? cleaned : fallback;
    };

    const jobResponsibilities = pickList(job.responsibilities, fallbackResponsibilities);
    const jobApplyCriteria = pickList(job.requirements, fallbackApplyCriteria);
    const educationLabel = job.education?.trim() || "Graduate";
    const preferredQualifications = (job.preferredQualifications ?? [])
        .map((item) => item?.trim())
        .filter(Boolean) as string[];
    const educationNote = preferredQualifications.length
        ? `(${preferredQualifications.join(", ")})`
        : "";
    const threshold =
        typeof job.eligibilityThreshold === "number" && job.eligibilityThreshold > 0
            ? job.eligibilityThreshold
            : 40;
    const aiChecklist = [
        "Relevant experience",
        job.department?.trim()
            ? `${job.department.trim()} experience`
            : "Experience in this field",
        job.skills?.length
            ? `Key skills: ${job.skills.slice(0, 4).join(", ")}`
            : "Key skills and qualifications",
        "Overall profile match",
    ];
    const jobDocumentId = job.slug || job._id || job.id;
    const apiBaseForDoc = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
    const jobDocumentUrl = jobDocumentId
        ? `${apiBaseForDoc}/careers/jobs/${encodeURIComponent(jobDocumentId)}/export`
        : undefined;

    /**
     * The analyze API needs a job that actually exists in the backend database. A CV is
     * only ever scored against this job's own record; if it cannot be resolved the
     * analysis is refused rather than run against some other opening.
     */
    const resolveJobTargetId = async (apiBase: string): Promise<string> => {
        if (job._id && /^[0-9a-fA-F]{24}$/.test(job._id)) return job._id;
        if (job.id && /^[0-9a-fA-F]{24}$/.test(job.id)) return job.id;

        try {
            const res = await fetch(`${apiBase}/careers/jobs`);
            const json = await res.json();
            const list: { _id?: string; slug?: string; title?: string }[] = Array.isArray(json?.data)
                ? json.data
                : [];
            const wantedSlug = (job.slug || "").trim();
            const wantedTitle = (job.title || "").trim().toLowerCase();
            const match =
                list.find((j) => wantedSlug && j?.slug === wantedSlug) ||
                list.find((j) => wantedTitle && String(j?.title || "").trim().toLowerCase() === wantedTitle);
            if (match?._id) return String(match._id);
            if (match?.slug) return String(match.slug);
        } catch {
            // Job list unavailable — handled below.
        }

        if (job.slug && job.slug.trim()) return job.slug.trim();
        throw new Error("This position could not be found. Please refresh the page and try again.");
    };

    const handleAnalyzeButtonClick = () => {
        if (isAnalyzing || !file) return;
        void runAnalysisPipeline();
    };

    const runAnalysisPipeline = async () => {
        if (!file) return;

        setIsAnalyzing(true);

        const fileSizeStr = file.size > 1024 * 1024
            ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
            : `${Math.round(file.size / 1024)} KB`;

        const objectUrl = URL.createObjectURL(file);
        const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

        try {
            // 1. Upload CV to Backend & Cloudinary
            const formData = new FormData();
            formData.append("cv", file);

            const uploadRes = await careersFetch(`${apiBase}/careers/cv/upload`, {
                method: "POST",
                body: formData,
            });

            const uploadJson = await uploadRes.json();
            if (!uploadRes.ok || !uploadJson.success) {
                throw new Error(uploadJson.message || "Failed to upload CV");
            }

            const candidateId = uploadJson.data.candidateId;
            rememberCandidateKey(uploadJson.data.candidateKey);
            const targetJobId = await resolveJobTargetId(apiBase);

            // 2. Trigger AI CV Analysis & Deterministic Score Calculation
            const analyzeRes = await careersFetch(`${apiBase}/careers/cv/analyze`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    candidateId,
                    jobId: targetJobId,
                }),
            });

            const analyzeJson = await analyzeRes.json();
            if (!analyzeRes.ok || !analyzeJson.success) {
                throw new Error(analyzeJson.message || "Failed to analyze CV");
            }

            const analysisData = analyzeJson.data;
            const profileData = analysisData.candidateProfile || {};
            const fullName = prettifyName(profileData.name);
            const firstName = fullName.split(" ")[0] || "";

            const candidateData: CandidateAnalysisData & {
                candidateId?: string;
                jobId?: string;
                analysisId?: string;
                fullProfile?: any;
            } = {
                candidateName: fullName,
                firstName: firstName,
                email: profileData.email || null,
                phone: profileData.phone || null,
                phones: Array.isArray(profileData.phones) && profileData.phones.length > 0
                    ? profileData.phones
                    : profileData.phone
                        ? [profileData.phone]
                        : [],
                verifiedPhone: null,
                linkedin: profileData.linkedin || null,
                // A returning candidate's stored photo, so they never have to re-upload it.
                image: profileData.photo || null,
                cvFile: file,
                cvName: file.name,
                cvSize: fileSizeStr,
                cvUrl: profileData.cv?.cloudinaryUrl || objectUrl,
                score: analysisData.matchScore ?? 0,
                summary: analysisData.explanation,
                requirementsMet: analysisData.matchedRequirements?.length > 0
                    ? analysisData.matchedRequirements
                    : analysisData.strengths || [],
                jobDetails: {
                    title: job?.title || jobCopy.title,
                    company: job?.company || jobCopy.company,
                    brand: job?.brand || jobCopy.brand,
                    location: job?.location || "",
                    type: job?.type || "",
                    experience: job?.experience || "",
                    education: `${educationLabel}${educationNote ? ` ${educationNote}` : ""}`,
                },
                breakdown: {
                    relevantExperience: analysisData.breakdown?.relevantExperience?.score ?? 0,
                    educationalQualification: analysisData.breakdown?.education?.score ?? 0,
                    keySkills: analysisData.breakdown?.skills?.score ?? 0,
                    roleFit: analysisData.breakdown?.roleFit?.score ?? 0,
                    industryExperience: analysisData.breakdown?.industryExperience?.score ?? 0,
                    locationPreference: analysisData.breakdown?.location?.score ?? 0,
                },
                breakdownNotes: {
                    "Relevant Experience": joinNote(analysisData.breakdown?.relevantExperience?.evidence),
                    "Educational Qualification": joinNote(analysisData.breakdown?.education?.evidence),
                    "Key Skills": joinNote(analysisData.breakdown?.skills?.matched),
                    "Role Fit": joinNote(analysisData.breakdown?.roleFit?.evidence),
                    "Industry Experience": joinNote(analysisData.breakdown?.industryExperience?.evidence),
                    "Location Preference": joinNote(analysisData.breakdown?.location?.evidence),
                },
                industryExperienceEvidence: analysisData.breakdown?.industryExperience?.evidence || [],
                candidateId: analysisData.candidateId,
                jobId: analysisData.jobId,
                analysisId: analysisData.analysisId,
                fullProfile: profileData,
            };

            if (onAnalyze) onAnalyze(candidateData);
        } catch (e) {
            // No made-up result: the candidate is told and can retry.
            console.error("CV analysis failed:", e);
            setAnalysisError(
                e instanceof Error && e.message
                    ? e.message
                    : "We could not analyse your CV right now. Please try again."
            );
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-3">
            <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-[5px]" />

            <div
                ref={shellRef}
                className="career-sheet relative overflow-hidden rounded-[18px] bg-[#fbfcf9] shadow-[0_30px_90px_rgba(0,0,0,0.28)]"
                style={{
                    width: MODAL_WIDTH,
                    aspectRatio: `${DESIGN_WIDTH} / ${DESIGN_HEIGHT}`,
                }}
            >
                <div className="absolute inset-0 overflow-hidden">
                    <div
                        className="career-panels absolute left-0 top-0 grid gap-[12px] overflow-hidden bg-white"
                        style={{
                            width: `${DESIGN_WIDTH}px`,
                            height: `${DESIGN_HEIGHT}px`,
                            gridTemplateColumns: "calc(68% - 8px) calc(32% - 8px)",
                            // Without an explicit row the single implicit row is sized to
                            // its content, leaving blank canvas under both panels.
                            gridTemplateRows: "minmax(0, 1fr)",
                            transform: `scale(${canvasScale ?? 1})`,
                            transformOrigin: "top left",
                            // Softened behind the progress overlay below.
                            filter: isAnalyzing ? "blur(6px)" : undefined,
                            pointerEvents: isAnalyzing ? "none" : undefined,
                            transition: "filter 260ms ease",
                            // Stay hidden for the single frame before the shell is measured,
                            // so the unscaled canvas never flashes.
                            visibility: canvasScale === null ? "hidden" : "visible",
                        }}
                    >
                        <button
                            type="button"
                            aria-label="Close"
                            onClick={() => onClose?.()}
                            className="absolute right-[16px] top-[12px] z-40 grid h-[42px] w-[42px] place-items-center text-[#0d1e35] transition hover:text-red-600"
                        >
                            <X className="h-[32px] w-[32px]" strokeWidth={2.5} />
                        </button>

                        <section className="relative overflow-hidden rounded-[14px] bg-white pl-6 py-6 bg-[#FBFCF9]">
                            <div className="pointer-events-none absolute bottom-0 right-0 top-0 w-[310px]">
                                <Image
                                    src={businessPersonClean}
                                    alt=""
                                    fill
                                    priority
                                    sizes="300px"
                                    className="object-fill"
                                />
                            </div>

                            <div className="boe-modal-scroll relative z-10 h-full max-w-[600px] overflow-y-auto pr-[14px] bg-[#FBFCF9]">
                                <div className="flex items-center gap-[13px]">
                                    {/* <span className="h-[3px] w-[55px] bg-[#8b6a3e]/70" /> */}
                                    <span className="text-[20px] font-semibold tracking-[0.12em] text-[#8b6a3e]">
                                        JOIN OUR TEAM
                                    </span>
                                    <span className="h-[3px] w-[55px] bg-[#8b6a3e]/70" />
                                </div>

                                <h2 className="mt-[10px] max-w-[600px] text-[22px] lg:text-[37px] font-semibold leading-[1.18] tracking-[-0.03em] text-[#2c1810]">
                                    {job.title || title}
                                </h2>

                                <div className="mt-[11px] flex flex-wrap items-center gap-x-[17px] gap-y-[5px] font-medium text-[20px] leading-none text-[#2C3341]">
                                    <span>{job.company || jobCopy.company}</span>
                                    {job.brand && job.brand !== job.company && (
                                        <>
                                            <span className="h-[23px] w-px bg-[#d4dadd]" />
                                            <span>{job.brand}</span>
                                        </>
                                    )}
                                </div>

                                <div className="mt-[18px] flex flex-wrap items-center gap-y-[12px] gap-x-[11px] border-b border-[#dce2e3] pb-[14px]">
                                    <MetaItem icon={MapPin}><span className="font-medium">{job.location || "Delhi NCR"}</span></MetaItem>
                                    <MetaItem icon={BriefcaseBusiness}><span className="font-medium">{job.type || "Full Time"}</span></MetaItem>
                                    <MetaItem icon={ChartNoAxesColumnIncreasing}>
                                        <span className="font-medium">{job.experience || "3 – 6 Years"}</span>
                                    </MetaItem>
                                    <MetaItem icon={GraduationCap} last wrap>
                                        <span className="block">
                                            {educationLabel}
                                            {educationNote ? (
                                                <>
                                                    <br />
                                                    <span className="text-[12px] font-medium">{educationNote}</span>
                                                </>
                                            ) : null}
                                        </span>
                                    </MetaItem>
                                </div>

                                <div className="mt-[15px] space-y-[11px]">
                                    <InfoSection title="The Opportunity">
                                        <p className="text-[19px] text-[#4D4D4D] font-normal">{job.description || jobCopy.opportunity}</p>
                                    </InfoSection>

                                    <InfoSection title="Key Responsibilities">
                                        <ul className="list-disc space-y-[4px] pl-[22px] marker:text-[#8b6a3e]">
                                            {jobResponsibilities.map((item) => (
                                                <li key={item} className="text-[#4D4D4D] font-normal text-[19px]">{item}</li>
                                            ))}
                                        </ul>
                                    </InfoSection>

                                    <InfoSection title="Who Can Apply">
                                        <ul className="list-disc space-y-[4px] pl-[22px] marker:text-[#8b6a3e]">
                                            {jobApplyCriteria.map((item) => (
                                                <li key={item} className="text-[#4D4D4D] font-normal text-[19px]">{item}</li>
                                            ))}
                                        </ul>
                                    </InfoSection>
                                </div>

                                {jobDocumentUrl ? (
                                    <a
                                        href={jobDocumentUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-[9px] inline-flex items-center gap-[12px] border-b-2 border-[#8b6a3e] pb-[5px] text-[21px] font-semibold text-[#8b6a3e] transition hover:text-[#5a3e2b]"
                                        title={`Download full job description for ${job.title || title}`}
                                    >
                                        View Full Job Details
                                        <ArrowRight className="h-[25px] w-[25px]" />
                                    </a>
                                ) : null}
                            </div>
                        </section>

                        <aside className="relative overflow-hidden rounded-[14px] bg-[#fffaf2] px-4 py-6">
                            <div className="pointer-events-none absolute -bottom-10 -right-6 h-[200px] w-[260px]">
                                <Image
                                    src="/assets/careers/moksha-bottom-leaf.png"
                                    alt="Leaf decoration"
                                    fill
                                    sizes="260px"
                                    className="object-contain object-bottom-right"
                                />
                            </div>

                            <div className="boe-modal-scroll relative z-10 h-full overflow-y-auto pr-[6px]">
                                <div className="text-[20px] font-semibold tracking-[1.2] text-[#8b6a3e]">
                                    LET AI HELP YOU
                                </div>
                                <h2 className="mt-[5px] text-[32px] font-medium leading-[1.18] tracking-[-0.04em] text-[#10243f]">
                                    Check Your Eligibility
                                    <br />
                                    <span className="text-[#8b6a3e]">with AI</span>
                                </h2>
                                <p className="mt-[8px] text-[17px] leading-[1.3] text-[#354b63]">
                                    Upload your CV and get an instant analysis
                                    <br className="max-md:hidden" />
                                    {" "}of how well your profile matches this position.
                                </p>

                                <div className="mt-[10px]">
                                    <UploadBox
                                        onFile={(next) => {
                                            setAnalysisError("");
                                            setFile(next);
                                        }}
                                        analysisError={analysisError}
                                    />
                                </div>

                                <div className="mt-[9px]">
                                    <h3 className="text-[20px] font-semibold text-[#8b6a3e]">AI will check:</h3>
                                    <ul className="mt-[7px] space-y-[4px] text-[15.5px] leading-[1.25] text-[#253950]">
                                        {aiChecklist.map((item) => (
                                            <li key={item} className="flex items-center gap-[10px]">
                                                <CheckCircle2 className="h-[20px] w-[20px] shrink-0 fill-[#8b6a3e] text-white" />
                                                <span className="text-[16px] leading-[1.3] text-[#42566c]">{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="mt-[9px] flex items-center gap-[17px] rounded-[8px] bg-[#fff8ed] px-3 py-2.5">
                                    <div
                                        className="relative grid h-[90px] w-[90px] shrink-0 place-items-center rounded-full"
                                        style={{
                                            background: `conic-gradient(#8b6a3e 0deg ${threshold * 3.6}deg,#cbd0d4 ${threshold * 3.6}deg 360deg)`,
                                        }}
                                    >
                                        <div className="absolute inset-[12px] rounded-full bg-white" />
                                        <span className="relative text-[26px] font-semibold text-[#12334a]">{threshold}%</span>
                                    </div>

                                    <div>
                                        <p className="text-[21px] font-semibold leading-[1.15] text-[#8b6a3e]">
                                            {threshold}% or above
                                            <br />= Eligible to Apply
                                        </p>
                                        <p className="mt-[8px] text-[14px] leading-[1.3] text-[#42566c]">
                                            Even if your score is lower, you may
                                            <br />
                                            still reach out to us for future opportunities.
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    disabled={!file || isAnalyzing}
                                    onClick={handleAnalyzeButtonClick}
                                    className={`mt-[8px] flex h-[48px] w-full items-center justify-center gap-[15px] rounded-[7px] text-[20px] font-medium text-white transition-all ${!file || isAnalyzing
                                        ? "bg-gray-400 cursor-not-allowed opacity-60 shadow-none"
                                        : "bg-[linear-gradient(180deg,#8b6a3e,#5a3e2b)] shadow-[0_7px_13px_rgba(0,84,51,0.22)] hover:brightness-110 cursor-pointer"
                                        }`}
                                >
                                    {isAnalyzing ? "Analyzing CV with AI..." : "Analyze My CV"}
                                    <ArrowRight className="h-[27px] w-[27px]" />
                                </button>

                                <div className="relative z-10 mt-[7px] flex items-center gap-[10px] text-[15px] leading-[1.3] text-[#526174]">
                                    <LockKeyhole className="h-[24px] w-[24px] shrink-0 fill-[#8b6a3e] text-white" />
                                    Your data is secure and will only be used for recruitment purposes.
                                </div>
                            </div>
                        </aside>
                    </div>

                    {/* ── Analysis progress ─────────────────────────────── */}
                    {isAnalyzing && (
                        <div className="absolute max-md:fixed inset-0 z-50 grid place-items-center bg-[#fffaf2]/90 px-8 text-center backdrop-blur-[2px]">
                            <div className="flex flex-col items-center">
                                <div className="relative grid h-[104px] w-[104px] place-items-center">
                                    {/* Circular animated spinner loader */}
                                    <svg className="absolute inset-0 h-full w-full animate-spin text-[#8b6a3e]" viewBox="0 0 104 104" fill="none">
                                        <circle
                                            className="opacity-20"
                                            cx="52"
                                            cy="52"
                                            r="44"
                                            stroke="#8b6a3e"
                                            strokeWidth="6"
                                        />
                                        <circle
                                            className="opacity-95"
                                            cx="52"
                                            cy="52"
                                            r="44"
                                            stroke="currentColor"
                                            strokeWidth="6"
                                            strokeDasharray="190"
                                            strokeDashoffset="75"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <span className="absolute inset-[10px] rounded-full bg-[#fffaf2] shadow-xs" />
                                    <FileUp
                                        className="relative h-[38px] w-[38px] text-[#8b6a3e] animate-pulse"
                                        strokeWidth={2.2}
                                    />
                                </div>

                                <h3 className="mt-[18px] text-[23px] font-semibold tracking-[-0.01em] text-[#0d2438]">
                                    Analyzing your CV
                                </h3>

                                <p
                                    key={analysisStep}
                                    className="boe-analyze-step mt-[6px] text-[15.5px] font-medium text-[#42566c]"
                                >
                                    {ANALYSIS_STEPS[analysisStep]}
                                </p>

                                <div className="mt-[16px] h-[5px] w-[240px] overflow-hidden rounded-full bg-[#dbeadf]">
                                    <span className="boe-analyze-sweep block h-full w-[35%] rounded-full bg-[linear-gradient(90deg,#8b6a3e,#d8c39f)]" />
                                </div>

                                <div className="mt-[14px] flex items-center gap-[7px]">
                                    {ANALYSIS_STEPS.map((label, index) => (
                                        <span
                                            key={label}
                                            className={`h-[6px] rounded-full transition-all duration-300 ${index === analysisStep
                                                    ? "w-[20px] bg-[#8b6a3e]"
                                                    : "w-[6px] bg-[#eadcc8]"
                                                }`}
                                        />
                                    ))}
                                </div>

                                <p className="mt-[16px] flex items-center gap-[7px] text-[12.5px] text-[#6b7a87]">
                                    <LockKeyhole className="h-[14px] w-[14px] text-[#8b6a3e]" />
                                    This takes a few seconds — please keep this window open.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
