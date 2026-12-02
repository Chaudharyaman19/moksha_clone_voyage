"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Cake,
  CalendarDays,
  Camera,
  Car,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Clock,
  Droplet,
  HeartHandshake,
  IdCard,
  Info,
  Languages,
  LoaderCircle,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Mountain,
  Phone,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
  Users,
  X,
} from "lucide-react";

import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import { useWebsiteSection } from "@/components/website/WebsiteContentContext";
import { lookupPincode } from "@/lib/pincode";
import { useAppDispatch } from "@/store/hooks";
import { setCredentials } from "@/store/slices/authSlice";
import {
  volunteerApi,
  VolunteerBloodGroup,
  VolunteerGender,
  VolunteerPreferredRole,
  VolunteerSchedulePreference,
} from "@/lib/volunteerApi";
import { ApiRequestError } from "@/lib/api";
import { trackEvent } from "@/lib/analytics";

import { ConductBanner, ConductDeclaration, ConductGrid } from "./VolunteerCodeOfConduct";
import {
  APPLICATION_STORAGE_KEY,
  Eyebrow,
  VOLUNTEER_IMAGES,
  VOLUNTEER_ROUTES,
  goldButtonClass,
  outlineButtonClass,
  primaryButtonClass,
  type StoredApplication,
} from "./sewa/shared";
import {
  AVAILABILITY_OPTIONS,
  DEFAULT_SERVICE_AREAS,
  DEFAULT_SKILLS,
  ID_PROOF_TYPES,
  INDIAN_STATES_AND_UTS,
  LANGUAGE_OPTIONS,
  PREFERRED_TIME_OPTIONS,
} from "./sewa/constants";

/* ────────────────────────────────────────────────────────────────────────────
 * Form model — identical fields to the previous registration form, so the
 * payload sent to POST /volunteers/register is unchanged.
 * ──────────────────────────────────────────────────────────────────────────── */

interface VolunteerForm {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  password: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  state: string;
  district: string;
  town: string;
  locality: string;
  pincode: string;
  motivation: string;
  experience: string;
  availability: string;
  preferredRole: string;
  whatsappPhone: string;
  occupation: string;
  organisation: string;
  languagesKnown: string;
  hoursPerWeek: string;
  emergencyOnCall: string;
  canParticipateFieldCases: string;
  ownVehicle: string;
  volunteeredBefore: string;
  previousOrganisationRole: string;
  emergencyContactName: string;
  emergencyContactRelationship: string;
  emergencyContactPhone: string;
  idProofType: string;
  idProofNumber: string;
}

const EMPTY_FORM: VolunteerForm = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  password: "",
  dateOfBirth: "",
  gender: "",
  bloodGroup: "",
  state: "",
  district: "",
  town: "",
  locality: "",
  pincode: "",
  motivation: "",
  experience: "",
  availability: "",
  preferredRole: "",
  whatsappPhone: "",
  occupation: "",
  organisation: "",
  languagesKnown: "",
  hoursPerWeek: "",
  emergencyOnCall: "",
  canParticipateFieldCases: "",
  ownVehicle: "",
  volunteeredBefore: "",
  previousOrganisationRole: "",
  emergencyContactName: "",
  emergencyContactRelationship: "",
  emergencyContactPhone: "",
  idProofType: "",
  idProofNumber: "",
};

const PHONE_FIELDS = new Set(["phone", "whatsappPhone", "emergencyContactPhone"]);
const PHONE_PATTERN = "[6-9][0-9]{9}";
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

function formatSubmitError(caughtError: unknown): string {
  if (caughtError instanceof ApiRequestError) {
    const msg = caughtError.message?.trim();
    if (msg && msg !== "Something went wrong. Please try again.") return msg;
    if (caughtError.status === 413) return "Uploaded files are too large. Please keep each file under 10MB.";
    if (caughtError.status === 409) return "An account with this mobile number or email already exists.";
    if (caughtError.status === 400 || caughtError.status === 422) {
      return "Some registration details or uploaded files are invalid. Please review your entries and try again.";
    }
    if (caughtError.status >= 500) {
      return `Registration server returned an error (${caughtError.status}). Please try again shortly.`;
    }
    return `Unable to submit registration (HTTP ${caughtError.status}). Please try again.`;
  }
  if (caughtError instanceof SyntaxError) {
    return "The server returned an unexpected response (file size may exceed limits or the server encountered an error). Please try again.";
  }
  if (caughtError instanceof TypeError || (caughtError instanceof Error && /fetch|network/i.test(caughtError.message))) {
    return "Unable to connect to the registration server. Please check your connection or verify the backend server is running, then try again.";
  }
  if (caughtError instanceof Error && caughtError.message.trim()) {
    return caughtError.message.trim();
  }
  return "Unable to submit your application right now. Please check your details and try again.";
}

const YES_NO_QUESTIONS: { name: keyof VolunteerForm; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { name: "emergencyOnCall", label: "Available for emergency / on-call sewa?", icon: Phone },
  { name: "canParticipateFieldCases", label: "Can participate in field cases?", icon: MapPin },
  { name: "ownVehicle", label: "Own vehicle available?", icon: Car },
  { name: "volunteeredBefore", label: "Volunteered with an NGO before?", icon: HeartHandshake },
];

const NEXT_STEPS = ["Application review", "Verification & orientation", "Sewa assignment"];

const COMMITMENTS = ["Treat families with dignity", "Follow your coordinator’s guidance", "Protect every family’s privacy"];

const GUIDELINES = [
  "Begin only after approval and orientation.",
  "Refer unclaimed cases to your coordinator.",
  "Do not accept fees or donations directly.",
  "Ask before taking or sharing photos.",
];

const STEPS = [
  { id: 1, number: "01", title: "Personal Details" },
  { id: 2, number: "02", title: "Sewa Preferences" },
  { id: 3, number: "03", title: "Review & Consent" },
] as const;

/* ────────────────────────────────────────────────────────────────────────────
 * Presentational helpers
 * ──────────────────────────────────────────────────────────────────────────── */

const inputClass =
  "h-9 w-full min-w-0 rounded-[8px] border border-[#E3D3BF] bg-white px-3 text-[13.5px] text-[#2C1810] outline-none transition placeholder:text-[#A08E7C] focus:border-[#8B6A3E] focus:ring-4 focus:ring-[#C99A4B]/20 disabled:bg-[#F7F1E8]";

const textareaClass =
  "min-h-[52px] w-full min-w-0 resize-y rounded-[8px] border border-[#E3D3BF] bg-white px-3 py-1.5 text-[13.5px] leading-snug text-[#2C1810] outline-none transition placeholder:text-[#A08E7C] focus:border-[#8B6A3E] focus:ring-4 focus:ring-[#C99A4B]/20";

const checkboxClass =
  "mt-0.5 h-[15px] w-[15px] shrink-0 cursor-pointer rounded border-[#CDB89C] accent-[#8B6A3E]";

function Field({
  icon: Icon,
  label,
  required,
  optional,
  hint,
  htmlFor,
  className = "",
  children,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  label: React.ReactNode;
  required?: boolean;
  optional?: boolean;
  hint?: React.ReactNode;
  htmlFor?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={htmlFor} className="mb-1 flex items-start gap-1.5 text-[13px] font-semibold leading-snug text-[#2C1810]">
        {Icon && <Icon className="mt-[2px] h-3.5 w-3.5 shrink-0 text-[#8B6A3E]" />}
        <span className="min-w-0">
          {label}
          {required && <span className="ml-0.5 text-[#D95A06]">*</span>}
          {optional && <span className="ml-1 font-normal text-[#7A6553]">(optional)</span>}
        </span>
      </label>
      <div className={Icon ? "sm:pl-5" : ""}>
        {children}
        {hint && <div className="mt-1 text-[11.5px] leading-snug text-[#7A6553]">{hint}</div>}
      </div>
    </div>
  );
}

function SelectBox({ className = "", children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select {...props} className={`${inputClass} cursor-pointer appearance-none pr-8 ${className}`}>
        {children}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A4030]" />
    </div>
  );
}

function FormSection({
  number,
  title,
  id,
  className = "",
  children,
}: {
  number: string;
  title: string;
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-32 rounded-[14px] border border-[#EBDCC7] bg-white p-4 shadow-[0_10px_24px_rgba(90,64,48,0.06)] sm:p-5 ${className}`}
    >
      <div className="mb-3.5 flex items-center gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#FBF0DC] text-[14px] font-extrabold text-[#5A4030] shadow-[inset_0_0_0_1px_#EBDCC7]">
          {number}
        </span>
        <h2 className="shrink-0 text-[17px] font-extrabold text-[#2C1810] sm:text-[19px]">{title}</h2>
        <span aria-hidden className="h-[2px] min-w-6 flex-1 bg-gradient-to-r from-[#C99A4B] to-[#C99A4B]/10" />
      </div>
      {children}
    </section>
  );
}

function SubHeading({ children, compact = false }: { children: React.ReactNode; compact?: boolean }) {
  return (
    <h3
      className={`flex items-center gap-3 border-t border-dashed border-[#E6D5BE] text-[12px] font-bold uppercase tracking-[0.06em] text-[#8B6A3E] ${
        compact ? "mb-2 mt-3 pt-2.5" : "mb-2.5 mt-4 pt-3.5"
      }`}
    >
      {children}
    </h3>
  );
}

function CheckOption({
  label,
  checked,
  onChange,
  name,
  compact = false,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
  name?: string;
  compact?: boolean;
}) {
  return (
    <label
      className={`flex min-w-0 cursor-pointer items-start gap-2 rounded-[7px] border leading-snug transition ${
        compact ? "min-h-[28px] px-2 py-1 text-[11.5px]" : "min-h-[34px] px-2.5 py-1.5 text-[12.5px]"
      } ${
        checked ? "border-[#C99A4B] bg-[#FBF3E4] text-[#2C1810]" : "border-[#EFE2D0] bg-white text-[#5B4635] hover:border-[#D9BE93]"
      }`}
    >
      <input type="checkbox" name={name} checked={checked} onChange={onChange} className={checkboxClass} />
      <span className="min-w-0">{label}</span>
    </label>
  );
}

/** File input styled as a button + full file name (wraps instead of truncating). */
function FilePicker({
  id,
  accept,
  buttonLabel,
  fileName,
  onFile,
  bordered = false,
}: {
  id: string;
  accept: string;
  buttonLabel: string;
  fileName?: string;
  onFile: (file: File | null) => void;
  bordered?: boolean;
}) {
  return (
    <div
      className={`relative flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1 ${
        bordered ? "min-h-9 rounded-[8px] border border-dashed border-[#D9BE93] bg-[#FFFCF7] px-2 py-1" : ""
      }`}
    >
      {/* Keep `required` only while no file has been chosen in state so switching steps never breaks validation. */}
      <input
        id={id}
        type="file"
        accept={accept}
        required={!fileName}
        onChange={(event) => onFile(event.target.files?.[0] ?? null)}
        className="peer absolute inset-0 h-full w-full cursor-pointer text-[0px] opacity-0 file:hidden"
      />
      <span className="pointer-events-none inline-flex shrink-0 items-center gap-1.5 rounded-[7px] bg-[#FBF0DC] px-2.5 py-1.5 text-[13px] font-semibold text-[#5A4030] peer-hover:bg-[#F4E2C2] peer-focus-visible:ring-4 peer-focus-visible:ring-[#C99A4B]/30">
        <Upload className="h-3.5 w-3.5" />
        {buttonLabel}
      </span>
      <span className={`pointer-events-none min-w-0 break-all text-[12.5px] leading-snug ${fileName ? "font-medium text-[#2C1810]" : "text-[#7A6553]"}`}>
        {fileName || "No file chosen"}
      </span>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 * Page
 * ──────────────────────────────────────────────────────────────────────────── */

export default function VolunteerRegister() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  // Admin-editable option lists (Website Settings → Volunteer page) keep working.
  const skillsSection = useWebsiteSection("volunteer-skills");
  const areasSection = useWebsiteSection("volunteer-service-areas");
  const formDropdowns = useWebsiteSection("volunteer-form-dropdowns");

  const dropdown = useCallback(
    (index: number, fallback: string) => {
      const raw = formDropdowns?.items?.[index]?.description || fallback;
      return raw
        .split(",")
        .map((option) => option.trim())
        .filter(Boolean);
    },
    [formDropdowns],
  );

  const genderOptions = dropdown(0, "Male, Female, Other");
  const bloodGroupOptions = dropdown(1, "A+, A-, B+, B-, AB+, AB-, O+, O-");
  const scheduleOptions = dropdown(2, "Weekdays, Weekends, Evenings, Emergency Support, Flexible");
  const roleOptions = dropdown(3, "Field Volunteer, Transport Support, Documentation, Family Coordination, Ritual Assistance");

  const serviceAreas = useMemo(() => {
    const items = areasSection?.items?.length ? areasSection.items.map((item) => item.title || "") : DEFAULT_SERVICE_AREAS;
    return items.filter(Boolean);
  }, [areasSection]);

  const skillOptions = useMemo(() => {
    const items = skillsSection?.items?.length ? skillsSection.items.map((item) => item.title || "") : DEFAULT_SKILLS;
    return items.filter(Boolean);
  }, [skillsSection]);

  const [form, setForm] = useState<VolunteerForm>(EMPTY_FORM);
  const [skills, setSkills] = useState<string[]>([]);
  const [volunteerAreas, setVolunteerAreas] = useState<string[]>([]);
  const [availabilityDays, setAvailabilityDays] = useState<string[]>([]);
  const [preferredTimes, setPreferredTimes] = useState<string[]>([]);
  const [isAdult, setIsAdult] = useState(false);
  const [detailsAccurate, setDetailsAccurate] = useState(false);
  const [dataConsent, setDataConsent] = useState(false);

  const [photograph, setPhotograph] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [idProof, setIdProof] = useState<File | null>(null);
  const [idScanLoading, setIdScanLoading] = useState(false);
  const [idScanResult, setIdScanResult] = useState<{
    detectedType?: string;
    isValidFormat?: boolean;
    maskedNumber?: string;
    message?: string;
  } | null>(null);
  const [idScanError, setIdScanError] = useState<string | null>(null);

  const [pincodeStatus, setPincodeStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [placeOptions, setPlaceOptions] = useState<string[]>([]);

  const [conductAgreed, setConductAgreed] = useState(false);
  const conductAgreedRef = useRef(false);
  const submitAfterConductRef = useRef(false);
  const [showConductModal, setShowConductModal] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [availabilityError, setAvailabilityError] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [maxReachedStep, setMaxReachedStep] = useState<1 | 2 | 3>(1);

  const formRef = useRef<HTMLFormElement>(null);
  const availabilityRef = useRef<HTMLFieldSetElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const showSubmitError = useCallback((message: string) => {
    setError(message);
    window.setTimeout(() => {
      errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 0);
  }, []);

  const needsProfessionalDetails = volunteerAreas.some((area) => /professional/i.test(area));

  const updateConductAgreed = useCallback((value: boolean) => {
    conductAgreedRef.current = value;
    setConductAgreed(value);
  }, []);

  /* Photograph preview (object URL revoked when replaced or on unmount) */
  const photoUrlRef = useRef<string | null>(null);
  const handlePhotographChange = (file: File | null) => {
    if (file && file.size > MAX_FILE_SIZE_BYTES) {
      showSubmitError("Photograph exceeds the 10MB limit. Please choose a smaller image file.");
      return;
    }
    setError("");
    if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    photoUrlRef.current = file ? URL.createObjectURL(file) : null;
    setPhotograph(file);
    setPhotoPreviewUrl(photoUrlRef.current);
  };
  useEffect(
    () => () => {
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    },
    [],
  );

  /* PIN code → state / district / town auto-fill. Every field stays editable afterwards.
     The status is reset/started in handleChange; this effect only runs the lookup. */
  useEffect(() => {
    if (!/^\d{6}$/.test(form.pincode)) return;
    let cancelled = false;
    lookupPincode(form.pincode).then((result) => {
      if (cancelled) return;
      if (!result) {
        setPincodeStatus("error");
        setPlaceOptions([]);
        return;
      }
      const places = result.places ?? [];
      setPlaceOptions(places);
      setForm((current) => ({
        ...current,
        state: result.state || current.state,
        district: result.district || result.city || current.district,
        town: current.town || (places.length === 1 ? places[0] : current.town),
      }));
      setPincodeStatus("done");
    });
    return () => {
      cancelled = true;
    };
  }, [form.pincode]);

  /* Code of Conduct modal: lock page scroll + close on Escape */
  const closeConductModal = () => {
    submitAfterConductRef.current = false;
    setShowConductModal(false);
  };

  useEffect(() => {
    if (!showConductModal) return;
    const html = document.documentElement;
    const body = document.body;
    const previous = {
      htmlOverflow: html.style.overflow,
      htmlOverscroll: html.style.overscrollBehavior,
      bodyOverflow: body.style.overflow,
      bodyOverscroll: body.style.overscrollBehavior,
    };
    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    body.style.overflow = "hidden";
    body.style.overscrollBehavior = "none";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        submitAfterConductRef.current = false;
        setShowConductModal(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      html.style.overflow = previous.htmlOverflow;
      html.style.overscrollBehavior = previous.htmlOverscroll;
      body.style.overflow = previous.bodyOverflow;
      body.style.overscrollBehavior = previous.bodyOverscroll;
    };
  }, [showConductModal]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name } = event.target;
    let { value } = event.target;
    if (PHONE_FIELDS.has(name)) value = value.replace(/\D/g, "").slice(0, 10);
    if (name === "pincode") {
      value = value.replace(/\D/g, "").slice(0, 6);
      if (value !== form.pincode) {
        const complete = /^\d{6}$/.test(value);
        setPincodeStatus(complete ? "loading" : "idle");
        if (!complete) setPlaceOptions([]);
      }
    }
    setForm((current) => ({ ...current, [name]: value }));
  };

  const toggleIn = (setter: React.Dispatch<React.SetStateAction<string[]>>, value: string) =>
    setter((items) => (items.includes(value) ? items.filter((item) => item !== value) : [...items, value]));

  const handleIdProofChange = async (file: File | null) => {
    if (file && file.size > MAX_FILE_SIZE_BYTES) {
      showSubmitError("ID proof file exceeds the 10MB limit. Please choose a smaller file.");
      return;
    }
    setError("");
    setIdProof(file);
    setIdScanResult(null);
    setIdScanError(null);
    if (!file) return;

    setIdScanLoading(true);
    try {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL ||
        (process.env.NODE_ENV === "production" ? "https://api.mokshasewa.org/api/v1" : "http://localhost:5001/api/v1");
      const formData = new FormData();
      formData.append("idProof", file);
      const res = await fetch(`${apiBase}/volunteers/scan-id-proof`, { method: "POST", body: formData });
      if (!res.ok) throw new Error(`Scan failed (${res.status})`);
      const data = await res.json();
      const payload = data?.data ?? data;
      const scan = payload?.idProofScan ?? payload;
      setIdScanResult({
        detectedType: scan?.detectedType ?? scan?.documentType,
        isValidFormat: scan?.isValidFormat ?? scan?.valid,
        maskedNumber: scan?.maskedNumber ?? scan?.displayNumber ?? scan?.detectedNumber ?? scan?.idNumber,
        message: scan?.message ?? scan?.hint,
      });
    } catch {
      setIdScanError("Live ID scan unavailable — you can still submit the form.");
    } finally {
      setIdScanLoading(false);
    }
  };

  const scrollToForm = () => {
    document.getElementById("volunteer-registration")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const goToStep = (target: 1 | 2 | 3) => {
    setStep(target);
    setMaxReachedStep((prev) => (target > prev ? target : prev));
    document.getElementById("volunteer-registration")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleNextStep = () => {
    setError("");
    if (formRef.current && !formRef.current.reportValidity()) return;

    if (step === 2 && availabilityDays.length === 0) {
      setAvailabilityError(true);
      availabilityRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      availabilityRef.current?.querySelector("input")?.focus({ preventScroll: true });
      return;
    }

    if (step === 1) goToStep(2);
    else if (step === 2) goToStep(3);
  };

  const handleStepperClick = (target: 1 | 2 | 3) => {
    if (target === step) return;
    if (target < step) {
      setStep(target);
      return;
    }
    if (target <= maxReachedStep) {
      if (formRef.current && !formRef.current.reportValidity()) return;
      if (step === 2 && availabilityDays.length === 0) {
        setAvailabilityError(true);
        availabilityRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      setStep(target);
    }
  };

  const submitRegistration = async () => {
    setError("");
    setIsSubmitting(true);

    // Locality + town/village become the street address; district is the service city
    // (the same value the PIN lookup filled into `city` before).
    const address = [form.locality.trim(), form.town.trim()].filter(Boolean).join(", ");

    try {
      const result = await volunteerApi.register({
        name: `${form.firstName} ${form.lastName}`.trim(),
        phone: form.phone,
        email: form.email,
        password: form.password,
        city: form.district.trim(),
        skills,
        dateOfBirth: form.dateOfBirth || undefined,
        gender: (form.gender || undefined) as VolunteerGender | undefined,
        bloodGroup: (form.bloodGroup || undefined) as VolunteerBloodGroup | undefined,
        address: address || undefined,
        state: form.state || undefined,
        pincode: form.pincode || undefined,
        motivation: form.motivation || undefined,
        experience: form.experience || undefined,
        schedulePreference: (form.availability || undefined) as VolunteerSchedulePreference | undefined,
        preferredRole: (form.preferredRole || undefined) as VolunteerPreferredRole | undefined,
        whatsappPhone: form.whatsappPhone || undefined,
        occupation: form.occupation || undefined,
        organisation: form.organisation || undefined,
        volunteerAreas,
        availabilityDays,
        preferredTimes,
        emergencyOnCall: form.emergencyOnCall === "Yes",
        canParticipateFieldCases: form.canParticipateFieldCases === "Yes",
        ownVehicle: form.ownVehicle === "Yes",
        languagesKnown: form.languagesKnown || undefined,
        hoursPerWeek: form.hoursPerWeek || undefined,
        volunteeredBefore: form.volunteeredBefore === "Yes",
        previousOrganisationRole: form.previousOrganisationRole || undefined,
        emergencyContact: {
          name: form.emergencyContactName,
          relationship: form.emergencyContactRelationship,
          phone: form.emergencyContactPhone || undefined,
        },
        idProofType: form.idProofType || undefined,
        idProofNumber: form.idProofNumber || undefined,
        declarationAccepted: true,
        photograph: photograph || undefined,
        idProof: idProof || undefined,
      });

      dispatch(
        setCredentials({
          user: { ...result.user, userType: "VOLUNTEER" },
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        }),
      );

      trackEvent("volunteer_form_submit", { form_name: "volunteer_registration", status: "success" });

      const stored: StoredApplication = {
        reference: result.volunteer?.code,
        firstName: form.firstName.trim(),
        submittedAt: new Date().toISOString(),
      };
      try {
        window.sessionStorage.setItem(APPLICATION_STORAGE_KEY, JSON.stringify(stored));
      } catch {
        /* storage unavailable (private mode) — the confirmation page still renders */
      }

      router.push(VOLUNTEER_ROUTES.received);
    } catch (caughtError) {
      showSubmitError(formatSubmitError(caughtError));
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (availabilityDays.length === 0) {
      setAvailabilityError(true);
      setStep(2);
      window.setTimeout(() => {
        availabilityRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        availabilityRef.current?.querySelector("input")?.focus({ preventScroll: true });
      }, 0);
      return;
    }

    if (!photograph) {
      showSubmitError("Please upload your photograph (JPG, PNG, or WebP, max 10MB) before submitting.");
      return;
    }

    if (!idProof) {
      showSubmitError("Please upload your ID proof document (JPG, PNG, WebP, or PDF, max 10MB) before submitting.");
      return;
    }

    if (!conductAgreedRef.current) {
      submitAfterConductRef.current = true;
      setShowConductModal(true);
      return;
    }

    await submitRegistration();
  };

  const stateOptions = useMemo(
    () => (form.state && !INDIAN_STATES_AND_UTS.includes(form.state) ? [form.state, ...INDIAN_STATES_AND_UTS] : INDIAN_STATES_AND_UTS),
    [form.state],
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FFFCF7] font-sans text-[#2C1810]">
      <Topbar />
      <Navbar />

      <main data-stage data-no-accent className="pt-[112px]">
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="relative overflow-hidden bg-[#FBF5EA]">
          <div className="relative h-[250px] w-full sm:h-[310px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[56%]">
            <Image
              src={VOLUNTEER_IMAGES.registration}
              alt="A Moksha Sewa coordinator going through a form with a family"
              fill
              priority
              quality={100}
              sizes="(min-width: 1024px) 56vw, 100vw"
              className="object-cover object-[50%_20%]"
            />
            <div
              aria-hidden
              className="absolute inset-0 hidden lg:block"
              style={{
                background:
                  "linear-gradient(90deg, #FBF5EA 0%, rgba(251,245,234,0.85) 5%, rgba(251,245,234,0.35) 11%, rgba(251,245,234,0) 18%)",
              }}
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#FBF5EA] to-transparent lg:hidden" />
          </div>

          <div className="relative mx-auto flex w-full max-w-7xl px-5 pb-7 pt-5 sm:px-8 lg:min-h-[360px] lg:items-center lg:py-10 xl:min-h-[390px]">
            <div className="w-full max-w-[520px] lg:w-[44%]">
              <Eyebrow trail>Volunteer registration</Eyebrow>
              <h1 className="mt-2.5 text-[28px] font-extrabold leading-[1.08] text-[#2C1810] sm:text-[36px] xl:text-[40px]">
                Give your time.
                <br />
                Stand beside a family.
              </h1>
              <p className="mt-2.5 text-[14.5px] leading-[1.55] text-[#5B4635] sm:text-[15.5px]">
                Volunteer with Moksha Sewa to support grieving families and help ensure a dignified farewell for those
                without support.
              </p>
              <button type="button" onClick={scrollToForm} className={`${goldButtonClass} mt-4`}>
                Start Registration
                <ArrowDown className="h-4 w-4" />
              </button>
              <p className="mt-2.5 text-[12.5px] font-medium text-[#5A4030] sm:text-[13px]">Moksha Sewa · A Namo Gange Trust initiative</p>
            </div>
          </div>
        </section>

        {/* ── Registration ─────────────────────────────────────── */}
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-8 sm:py-7 lg:py-8">
          <header id="volunteer-registration" className="mb-4 scroll-mt-32">
            <Eyebrow trail>Volunteer with Moksha Sewa</Eyebrow>
            <h2 className="mt-1.5 text-[26px] font-extrabold leading-[1.1] text-[#2C1810] sm:text-[32px]">Volunteer Registration</h2>
            <p className="mt-1 text-[14.5px] font-semibold text-[#5A4030] sm:text-[15.5px]">Moksha Sewa · A Namo Gange Trust initiative</p>
          </header>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start lg:gap-6">
            {/* Form column */}
            <div className="flex min-w-0 flex-col">
              {/* 3-step stepper bar */}
              <nav aria-label="Registration steps" className="mb-3 grid shrink-0 grid-cols-3 gap-2">
                {STEPS.map((item) => {
                  const isActive = step === item.id;
                  const isCompleted = item.id < step || (item.id <= maxReachedStep && item.id !== step);
                  const canJump = item.id <= maxReachedStep;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!canJump && !isActive}
                      onClick={() => handleStepperClick(item.id)}
                      aria-current={isActive ? "step" : undefined}
                      className={`flex min-w-0 items-center gap-2 rounded-[10px] border px-2.5 py-2 text-left transition sm:px-3 sm:py-2 ${
                        isActive
                          ? "border-[#8B6A3E] bg-[#FBF0DC] text-[#2C1810] shadow-[0_6px_14px_rgba(115,83,47,0.12)]"
                          : isCompleted
                            ? "border-[#D9BE93] bg-white text-[#2C1810] hover:border-[#8B6A3E]"
                            : "cursor-default border-[#EFE2D0] bg-white/75 text-[#8A7562]"
                      }`}
                    >
                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[12px] font-extrabold ${
                          isActive
                            ? "bg-[#8B6A3E] text-white"
                            : isCompleted
                              ? "bg-[#2F7A4B] text-white"
                              : "bg-[#FBF5EA] text-[#7A6553]"
                        }`}
                      >
                        {isCompleted && item.id < step ? <CircleCheck className="h-3.5 w-3.5" /> : item.number}
                      </span>
                      <span className="min-w-0 truncate text-[12px] font-bold sm:text-[13px]">{item.title}</span>
                    </button>
                  );
                })}
              </nav>

              <form ref={formRef} onSubmit={handleSubmit} className="flex flex-1 flex-col">
                {/* 01 — Personal details */}
                {step === 1 && (
                <FormSection number="01" title="Personal Details" className="flex flex-1 flex-col justify-between">
                  <div>
                  <div className="grid gap-x-3.5 gap-y-3 sm:grid-cols-2">
                    <Field icon={UserRound} label="First name" required htmlFor="vr-firstName">
                      <input id="vr-firstName" name="firstName" autoComplete="given-name" required value={form.firstName} onChange={handleChange} className={inputClass} placeholder="Enter first name" />
                    </Field>
                    <Field icon={UserRound} label="Last name" required htmlFor="vr-lastName">
                      <input id="vr-lastName" name="lastName" autoComplete="family-name" required value={form.lastName} onChange={handleChange} className={inputClass} placeholder="Enter last name" />
                    </Field>

                    <Field icon={Phone} label="Mobile number" required htmlFor="vr-phone">
                      <div className="flex min-w-0 gap-2">
                        <span className="inline-flex h-9 shrink-0 items-center rounded-[8px] border border-[#E3D3BF] bg-[#FBF5EA] px-2.5 text-[13.5px] font-semibold text-[#5A4030]">+91</span>
                        <input
                          id="vr-phone"
                          name="phone"
                          type="tel"
                          autoComplete="tel-national"
                          inputMode="numeric"
                          required
                          maxLength={10}
                          pattern={PHONE_PATTERN}
                          title="Enter a valid 10-digit Indian mobile number"
                          value={form.phone}
                          onChange={handleChange}
                          className={inputClass}
                          placeholder="10-digit mobile number"
                        />
                      </div>
                    </Field>
                    <Field icon={Mail} label="Email" required htmlFor="vr-email">
                      <input id="vr-email" name="email" type="email" autoComplete="email" required value={form.email} onChange={handleChange} className={inputClass} placeholder="Enter your email address" />
                    </Field>

                    <Field icon={MessageCircle} label="WhatsApp number" optional htmlFor="vr-whatsapp">
                      <input
                        id="vr-whatsapp"
                        name="whatsappPhone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        pattern={PHONE_PATTERN}
                        title="Enter a valid 10-digit Indian mobile number"
                        value={form.whatsappPhone}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="If different from mobile"
                      />
                    </Field>
                    <Field icon={Cake} label="Date of birth" required htmlFor="vr-dob">
                      <input id="vr-dob" name="dateOfBirth" type="date" required value={form.dateOfBirth} onChange={handleChange} className={inputClass} />
                    </Field>

                    <Field icon={Users} label="Gender" required htmlFor="vr-gender">
                      <SelectBox id="vr-gender" name="gender" required value={form.gender} onChange={handleChange}>
                        <option value="">Select gender</option>
                        {genderOptions.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </SelectBox>
                    </Field>
                    <Field icon={Droplet} label="Blood group" optional htmlFor="vr-blood">
                      <SelectBox id="vr-blood" name="bloodGroup" value={form.bloodGroup} onChange={handleChange}>
                        <option value="">Select blood group</option>
                        {bloodGroupOptions.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </SelectBox>
                    </Field>

                    <Field icon={Languages} label="Preferred language" optional htmlFor="vr-language">
                      <SelectBox id="vr-language" name="languagesKnown" value={form.languagesKnown} onChange={handleChange}>
                        <option value="">Select preferred language</option>
                        {LANGUAGE_OPTIONS.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </SelectBox>
                    </Field>
                    <Field icon={BriefcaseBusiness} label="Occupation / profession" optional htmlFor="vr-occupation">
                      <input id="vr-occupation" name="occupation" value={form.occupation} onChange={handleChange} className={inputClass} placeholder="e.g., Teacher, Student, Engineer" />
                    </Field>

                    <Field icon={Building2} label="Organisation / institution" optional htmlFor="vr-organisation">
                      <input id="vr-organisation" name="organisation" value={form.organisation} onChange={handleChange} className={inputClass} placeholder="Where you work or study" />
                    </Field>
                    <Field icon={Lock} label="Create password" required htmlFor="vr-password" hint="At least 8 characters. You’ll use it to sign in as a volunteer.">
                      <input id="vr-password" name="password" type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={handleChange} className={inputClass} placeholder="Create a password" />
                    </Field>
                  </div>

                  <label className="mt-3.5 flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-[#2C1810]">
                    <input type="checkbox" required checked={isAdult} onChange={(event) => setIsAdult(event.target.checked)} className={checkboxClass} />
                    <span>
                      I am 18 years of age or older.<span className="ml-0.5 text-[#D95A06]">*</span>
                    </span>
                  </label>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#EFE2D0] pt-3.5">
                    <span className="text-[12px] font-medium text-[#7A6553]">Step 1 of 3</span>
                    <button type="button" onClick={handleNextStep} className={`${primaryButtonClass} w-full sm:w-auto sm:min-w-[200px]`}>
                      Next: Sewa Preferences <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </FormSection>
                )}

                {/* 02 — Sewa preferences */}
                {step === 2 && (
                <FormSection number="02" title="Sewa Preferences" className="flex flex-1 flex-col justify-between">
                  <div>
                  <div className="grid gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                    <Field
                      icon={IdCard}
                      label="PIN code"
                      required
                      htmlFor="vr-pincode"
                      hint={
                        pincodeStatus === "loading" ? (
                          <span className="inline-flex items-center gap-1.5"><LoaderCircle className="h-3.5 w-3.5 animate-spin" /> Looking up area…</span>
                        ) : pincodeStatus === "done" ? (
                          <span className="text-[#2F7A4B]">Found: {[form.district, form.state].filter(Boolean).join(", ")}</span>
                        ) : pincodeStatus === "error" ? (
                          <span className="text-[#B4471B]">Not found — enter manually.</span>
                        ) : (
                          "Auto-fills state & district."
                        )
                      }
                    >
                      <input
                        id="vr-pincode"
                        name="pincode"
                        type="tel"
                        autoComplete="postal-code"
                        inputMode="numeric"
                        required
                        maxLength={6}
                        pattern="[0-9]{6}"
                        title="Enter a valid 6-digit PIN code"
                        value={form.pincode}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="6-digit PIN code"
                      />
                    </Field>
                    <Field icon={MapPin} label="State / UT" required htmlFor="vr-state">
                      <SelectBox id="vr-state" name="state" required value={form.state} onChange={handleChange}>
                        <option value="">Select state / UT</option>
                        {stateOptions.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </SelectBox>
                    </Field>
                    <Field icon={Building2} label="District" required htmlFor="vr-district">
                      <input id="vr-district" name="district" required minLength={2} value={form.district} onChange={handleChange} className={inputClass} placeholder="Enter district" />
                    </Field>

                    <Field icon={Mountain} label="City / town / village" required htmlFor="vr-town">
                      <input
                        id="vr-town"
                        name="town"
                        list={placeOptions.length ? "vr-town-options" : undefined}
                        required
                        minLength={2}
                        value={form.town}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder={placeOptions.length ? "Select or type city / town" : "Enter city / town / village"}
                      />
                      {placeOptions.length > 0 && (
                        <datalist id="vr-town-options">
                          {placeOptions.map((place) => (
                            <option key={place} value={place} />
                          ))}
                        </datalist>
                      )}
                    </Field>
                    <Field icon={MapPin} label="Locality" required htmlFor="vr-locality" className="lg:col-span-2">
                      <input id="vr-locality" name="locality" autoComplete="address-line1" required minLength={3} value={form.locality} onChange={handleChange} className={inputClass} placeholder="House / street / area" />
                    </Field>
                  </div>

                  {/* Interests */}
                  <fieldset className="mt-2.5 min-w-0 border-t border-dashed border-[#E6D5BE] pt-2.5">
                    <legend className="mb-1 flex items-start gap-1.5 text-[12.5px] font-semibold text-[#2C1810]">
                      <Users className="mt-[2px] h-3.5 w-3.5 shrink-0 text-[#8B6A3E]" />
                      <span>
                        Sewa interests <span className="font-normal text-[#7A6553]">(select one or more)</span>
                      </span>
                    </legend>
                    <div className="grid gap-1 sm:grid-cols-2 sm:pl-5 lg:grid-cols-3">
                      {serviceAreas.map((area) => (
                        <CheckOption key={area} label={area} checked={volunteerAreas.includes(area)} onChange={() => toggleIn(setVolunteerAreas, area)} compact />
                      ))}
                    </div>
                  </fieldset>

                  {/* Availability + Preferred time side by side */}
                  <div className="mt-2.5 grid gap-3 border-t border-dashed border-[#E6D5BE] pt-2.5 md:grid-cols-2">
                    <fieldset ref={availabilityRef} className="min-w-0">
                      <legend className="mb-1 flex items-start gap-1.5 text-[12.5px] font-semibold text-[#2C1810]">
                        <CalendarDays className="mt-[2px] h-3.5 w-3.5 shrink-0 text-[#8B6A3E]" />
                        <span>
                          Availability<span className="ml-0.5 text-[#D95A06]">*</span>{" "}
                          <span className="font-normal text-[#7A6553]">(at least one)</span>
                        </span>
                      </legend>
                      <div className="flex flex-wrap gap-1 sm:pl-5">
                        {AVAILABILITY_OPTIONS.map((option) => (
                          <CheckOption
                            key={option}
                            label={option}
                            checked={availabilityDays.includes(option)}
                            onChange={() => {
                              setAvailabilityError(false);
                              toggleIn(setAvailabilityDays, option);
                            }}
                            compact
                          />
                        ))}
                      </div>
                      {availabilityError && (
                        <p role="alert" className="mt-1 flex items-center gap-1.5 text-[12px] font-medium text-[#B4471B] sm:pl-5">
                          <CircleAlert className="h-3.5 w-3.5 shrink-0" /> Please select at least one availability option.
                        </p>
                      )}
                    </fieldset>

                    <fieldset className="min-w-0">
                      <legend className="mb-1 flex items-start gap-1.5 text-[12.5px] font-semibold text-[#2C1810]">
                        <Clock className="mt-[2px] h-3.5 w-3.5 shrink-0 text-[#8B6A3E]" />
                        <span>
                          Preferred time <span className="font-normal text-[#7A6553]">(optional)</span>
                        </span>
                      </legend>
                      <div className="flex flex-wrap gap-1 sm:pl-5">
                        {PREFERRED_TIME_OPTIONS.map((option) => (
                          <CheckOption key={option} label={option} checked={preferredTimes.includes(option)} onChange={() => toggleIn(setPreferredTimes, option)} compact />
                        ))}
                      </div>
                    </fieldset>
                  </div>

                  <div className="mt-2.5 grid gap-x-3 gap-y-2 border-t border-dashed border-[#E6D5BE] pt-2.5 sm:grid-cols-2">
                    <Field icon={CalendarDays} label="Preferred schedule" required htmlFor="vr-schedule">
                      <SelectBox id="vr-schedule" name="availability" required value={form.availability} onChange={handleChange}>
                        <option value="">Select schedule</option>
                        {scheduleOptions.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </SelectBox>
                    </Field>
                    <Field icon={HeartHandshake} label="Preferred role" required htmlFor="vr-role">
                      <SelectBox id="vr-role" name="preferredRole" required value={form.preferredRole} onChange={handleChange}>
                        <option value="">Select preferred role</option>
                        {roleOptions.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </SelectBox>
                    </Field>

                    <Field icon={Clock} label="Preferred days / hours" optional htmlFor="vr-hours">
                      <input id="vr-hours" name="hoursPerWeek" value={form.hoursPerWeek} onChange={handleChange} className={inputClass} placeholder="e.g., Mon–Fri, 10 AM–4 PM" />
                    </Field>
                    <Field
                      icon={BriefcaseBusiness}
                      label="Skills / experience"
                      optional={!needsProfessionalDetails}
                      required={needsProfessionalDetails}
                      htmlFor="vr-experience"
                      hint={<span className="italic">Required for Professional Sewa</span>}
                    >
                      <input
                        id="vr-experience"
                        name="experience"
                        required={needsProfessionalDetails}
                        value={form.experience}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="e.g., counselling, legal"
                      />
                    </Field>

                    <Field icon={Sparkles} label="Why would you like to volunteer?" required htmlFor="vr-motivation" className="sm:col-span-2">
                      <textarea id="vr-motivation" name="motivation" required rows={2} value={form.motivation} onChange={handleChange} className={textareaClass} placeholder="Share what motivates you to offer sewa" />
                    </Field>
                  </div>

                  <div className="mt-2.5 min-w-0">
                    <p className="mb-1 flex items-start gap-1.5 text-[12.5px] font-semibold text-[#2C1810]">
                      <Sparkles className="mt-[2px] h-3.5 w-3.5 shrink-0 text-[#8B6A3E]" />
                      <span>
                        Skills you can offer <span className="font-normal text-[#7A6553]">(optional)</span>
                      </span>
                    </p>
                    <div className="flex flex-wrap gap-1 sm:pl-5">
                      {skillOptions.map((skill) => {
                        const selected = skills.includes(skill);
                        return (
                          <button
                            key={skill}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => toggleIn(setSkills, skill)}
                            className={`inline-flex max-w-full items-center gap-1 rounded-full border px-2.5 py-0.5 text-left text-[11.5px] font-medium leading-tight transition ${
                              selected ? "border-[#8B6A3E] bg-[#8B6A3E] text-white" : "border-[#E3D3BF] bg-white text-[#5A4030] hover:border-[#C99A4B]"
                            }`}
                          >
                            {selected && <CircleCheck className="h-3 w-3 shrink-0" />}
                            <span className="min-w-0 break-words">{skill}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-2.5 grid gap-x-3 gap-y-2 border-t border-dashed border-[#E6D5BE] pt-2.5 sm:grid-cols-2">
                    {YES_NO_QUESTIONS.map(({ name, label, icon }) => (
                      <Field key={name} icon={icon} label={label} required htmlFor={`vr-${name}`}>
                        <SelectBox id={`vr-${name}`} name={name} required value={form[name]} onChange={handleChange}>
                          <option value="">Select</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </SelectBox>
                      </Field>
                    ))}
                    <Field icon={Building2} label="Previous organisation & role" optional htmlFor="vr-prevorg" className="sm:col-span-2">
                      <input id="vr-prevorg" name="previousOrganisationRole" value={form.previousOrganisationRole} onChange={handleChange} className={inputClass} placeholder="e.g., Red Cross — Field volunteer" />
                    </Field>
                  </div>
                  </div>

                  <div className="mt-3.5 flex flex-col-reverse gap-2.5 border-t border-[#EFE2D0] pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <button type="button" onClick={() => goToStep(1)} className={outlineButtonClass}>
                      <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                    <button type="button" onClick={handleNextStep} className={`${primaryButtonClass} sm:min-w-[200px]`}>
                      Next: Review & Consent <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </FormSection>
                )}

                {/* 03 — Review & consent */}
                {step === 3 && (
                <FormSection number="03" title="Review & Consent" className="flex flex-1 flex-col justify-between">
                  <div>
                  <h3 className="mb-2 text-[12px] font-bold uppercase tracking-[0.06em] text-[#8B6A3E]">Emergency contact</h3>
                  <div className="grid gap-x-3 gap-y-2.5 sm:grid-cols-3">
                    <Field icon={UserRound} label="Contact person" required htmlFor="vr-ec-name">
                      <input id="vr-ec-name" name="emergencyContactName" required value={form.emergencyContactName} onChange={handleChange} className={inputClass} placeholder="Full name" />
                    </Field>
                    <Field icon={Users} label="Relationship" required htmlFor="vr-ec-relation">
                      <input id="vr-ec-relation" name="emergencyContactRelationship" required value={form.emergencyContactRelationship} onChange={handleChange} className={inputClass} placeholder="e.g., Father, Spouse" />
                    </Field>
                    <Field icon={Phone} label="Emergency mobile" required htmlFor="vr-ec-phone">
                      <input
                        id="vr-ec-phone"
                        name="emergencyContactPhone"
                        type="tel"
                        inputMode="numeric"
                        required
                        maxLength={10}
                        pattern={PHONE_PATTERN}
                        title="Enter a valid 10-digit Indian mobile number"
                        value={form.emergencyContactPhone}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="10-digit mobile"
                      />
                    </Field>
                  </div>

                  <SubHeading compact>Identity verification</SubHeading>
                  <div className="grid gap-x-3 gap-y-2.5 sm:grid-cols-2">
                    <Field icon={IdCard} label="ID proof type" required htmlFor="vr-idtype">
                      <SelectBox id="vr-idtype" name="idProofType" required value={form.idProofType} onChange={handleChange}>
                        <option value="">Select ID proof</option>
                        {ID_PROOF_TYPES.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </SelectBox>
                    </Field>
                    <Field icon={IdCard} label="ID proof number" required htmlFor="vr-idnumber">
                      <input id="vr-idnumber" name="idProofNumber" required value={form.idProofNumber} onChange={handleChange} className={inputClass} placeholder="Enter ID number" />
                    </Field>

                    <Field icon={Camera} label="Upload photograph" required htmlFor="vr-photo" hint="JPG, PNG or WebP · max 10MB">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="grid h-[50px] w-[50px] shrink-0 place-items-center overflow-hidden rounded-[8px] border border-[#E3D3BF] bg-[#FBF5EA]">
                          {photoPreviewUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={photoPreviewUrl} alt="Selected photograph preview" className="h-full w-full object-cover" />
                          ) : (
                            <Camera className="h-4 w-4 text-[#A08E7C]" />
                          )}
                        </div>
                        <FilePicker
                          id="vr-photo"
                          accept="image/jpeg,image/png,image/webp"
                          buttonLabel={photograph ? "Change photo" : "Choose photo"}
                          fileName={photograph?.name}
                          onFile={handlePhotographChange}
                        />
                      </div>
                    </Field>

                    <Field icon={Upload} label="Upload ID proof (Aadhaar / PAN)" required htmlFor="vr-idproof" hint="JPG, PNG, WebP or PDF · max 10MB">
                      <FilePicker
                        id="vr-idproof"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        buttonLabel={idProof ? "Change file" : "Choose file"}
                        fileName={idProof?.name}
                        onFile={handleIdProofChange}
                        bordered
                      />
                      {idScanLoading && (
                        <p className="mt-1.5 inline-flex items-center gap-2 text-[12.5px] font-medium text-[#8B6A3E]">
                          <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> Scanning ID proof…
                        </p>
                      )}
                      {!idScanLoading && idScanResult && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 rounded-[8px] border border-[#E3D3BF] bg-[#FBF5EA] px-2.5 py-1.5 text-[12px]">
                          {idScanResult.detectedType && <span className="font-semibold text-[#2C1810]">Detected: {idScanResult.detectedType}</span>}
                          {typeof idScanResult.isValidFormat === "boolean" && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${
                                idScanResult.isValidFormat ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {idScanResult.isValidFormat ? <CircleCheck className="h-3 w-3" /> : <CircleAlert className="h-3 w-3" />}
                              {idScanResult.isValidFormat ? "Valid format" : "Format mismatch"}
                            </span>
                          )}
                          {idScanResult.maskedNumber && <span className="break-all font-mono text-[#5A4030]">{idScanResult.maskedNumber}</span>}
                          {idScanResult.message && <span className="text-[#7A6553]">{idScanResult.message}</span>}
                        </div>
                      )}
                      {!idScanLoading && idScanError && (
                        <p className="mt-1.5 inline-flex items-start gap-1.5 text-[12px] text-[#8B6A3E]">
                          <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {idScanError}
                        </p>
                      )}
                    </Field>
                  </div>

                  <SubHeading compact>Declaration</SubHeading>
                  <div className="flex items-start gap-2.5 rounded-[10px] border border-[#EBDCC7] bg-[#FBF5EA] px-3 py-2">
                    <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#B76B16]" />
                    <p className="min-w-0 text-[12.5px] leading-snug text-[#5B4635]">
                      <button type="button" onClick={() => setShowConductModal(true)} className="font-bold text-[#5A4030] underline underline-offset-2 hover:text-[#B76B16]">
                        Read the Code of Conduct.
                      </button>{" "}
                      Understand the expected conduct, values and responsibilities for all Moksha Sewa volunteers.
                    </p>
                  </div>

                  <div className="mt-2.5 space-y-2">
                    <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-[#2C1810]">
                      <input type="checkbox" required checked={detailsAccurate} onChange={(event) => setDetailsAccurate(event.target.checked)} className={checkboxClass} />
                      <span>I confirm that the details I have provided are accurate and complete.<span className="ml-0.5 text-[#D95A06]">*</span></span>
                    </label>
                    <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-[#2C1810]">
                      <input
                        type="checkbox"
                        checked={conductAgreed}
                        onChange={(event) => {
                          if (event.target.checked) {
                            // Agreement is given inside the Code of Conduct dialog.
                            setShowConductModal(true);
                          } else {
                            updateConductAgreed(false);
                          }
                        }}
                        className={checkboxClass}
                      />
                      <span>I have read and agree to follow the Code of Conduct.<span className="ml-0.5 text-[#D95A06]">*</span></span>
                    </label>
                    <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-[#2C1810]">
                      <input type="checkbox" required checked={dataConsent} onChange={(event) => setDataConsent(event.target.checked)} className={checkboxClass} />
                      <span>
                        I consent to Moksha Sewa (A Namo Gange Trust initiative) using my information for application processing
                        and related volunteer activities.<span className="ml-0.5 text-[#D95A06]">*</span>
                      </span>
                    </label>
                  </div>

                  {error && (
                    <div
                      ref={errorRef}
                      role="alert"
                      className="mt-3 flex items-start gap-2 rounded-[10px] border border-red-300 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-800"
                    >
                      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <span className="min-w-0 break-words">{error}</span>
                    </div>
                  )}
                  </div>

                  <div>
                  <div className="mt-3.5 flex flex-col-reverse gap-2.5 border-t border-[#EFE2D0] pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <button type="button" onClick={() => goToStep(2)} className={outlineButtonClass}>
                      <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                    <button type="submit" disabled={isSubmitting} className={`${primaryButtonClass} w-full sm:w-auto sm:min-w-[220px]`}>
                      {isSubmitting ? (
                        <>
                          <LoaderCircle className="h-4 w-4 animate-spin" /> Submitting…
                        </>
                      ) : (
                        <>
                          Submit Application <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 text-[12px] text-[#7A6553]">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#8B6A3E]" /> Your information is safe and secure with us.
                  </p>
                  </div>
                </FormSection>
                )}
              </form>
            </div>

            {/* Side column */}
            <aside className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-[118px]">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[12px] border border-[#EBDCC7] shadow-[0_8px_20px_rgba(90,64,48,0.08)] lg:aspect-auto lg:h-[160px]">
                <Image
                  src={VOLUNTEER_IMAGES.registration}
                  alt="Moksha Sewa coordinator explaining the volunteer process to a family"
                  fill
                  quality={100}
                  sizes="(min-width: 1024px) 36vw, 100vw"
                  className="object-cover object-[50%_20%]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-[12px] border border-[#EBDCC7] bg-[#FBF5EA] p-3.5">
                  <div className="flex items-center gap-2">
                    <h2 className="shrink-0 text-[15px] font-extrabold text-[#2C1810]">What happens next?</h2>
                    <span aria-hidden className="h-[2px] min-w-3 flex-1 bg-[#C99A4B]" />
                  </div>
                  <ol className="mt-2.5">
                    {NEXT_STEPS.map((step, index) => (
                      <li key={step} className="relative flex items-center gap-2.5 pb-2.5 last:pb-0">
                        {index < NEXT_STEPS.length - 1 && (
                          <span aria-hidden className="absolute bottom-0 left-[12px] top-6 w-[1.5px] bg-[#E2CBA6]" />
                        )}
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-[11px] font-extrabold text-[#5A4030] shadow-[inset_0_0_0_1px_#E2CBA6]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="text-[12.5px] font-bold leading-snug text-[#2C1810]">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex flex-col justify-between rounded-[12px] border border-[#EBDCC7] bg-[#FBF5EA] p-3.5">
                  <div className="flex items-start gap-2">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B76B16]" />
                    <div className="min-w-0">
                      <h2 className="text-[15px] font-extrabold text-[#B76B16]">Before you apply</h2>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#5B4635]">
                        Keep your basic details, location information, ID proof and a photograph handy to complete the
                        registration in one go.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-[12px] bg-gradient-to-br from-[#2C1810] via-[#3D2617] to-[#5A3B22] p-4 text-white shadow-[0_12px_26px_rgba(44,24,16,0.18)]">
                <div className="absolute right-3 top-2.5 h-16 w-20 opacity-95 sm:h-20 sm:w-24">
                  <Image src="/homelogo/mok-footer-white.png" alt="" fill quality={100} sizes="96px" className="object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.35)]" />
                </div>
                <span aria-hidden className="block h-[2px] w-16 rounded-full bg-[#F4C46A]" />
                <h2 className="mt-2 pr-20 text-[17.5px] font-extrabold leading-tight text-white sm:pr-24">Your Commitment as a Volunteer</h2>
                <ul className="mt-2.5 space-y-1.5">
                  {COMMITMENTS.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[13px] leading-snug text-[#FFF6E8]">
                      <CircleCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F4C46A]" />
                      {item}
                    </li>
                  ))}
                </ul>
                <span aria-hidden className="mt-3 block h-[1px] w-full bg-[#F4C46A]/60" />
                <Link href={VOLUNTEER_ROUTES.contact} className="mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-white underline underline-offset-4 hover:text-[#F4C46A]">
                  Need help with your application? <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="rounded-[12px] border border-[#EBDCC7] bg-white p-4 shadow-[0_8px_20px_rgba(90,64,48,0.05)]">
                <div className="flex items-center gap-3">
                  <h2 className="shrink-0 text-[16.5px] font-extrabold text-[#2C1810]">Volunteer Guidelines</h2>
                  <span aria-hidden className="h-[2px] min-w-6 flex-1 bg-[#C99A4B]" />
                </div>
                <ol className="mt-2.5 space-y-2">
                  {GUIDELINES.map((item, index) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#FBF0DC] text-[11px] font-extrabold text-[#5A4030]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="pt-0.5 text-[12.5px] leading-snug text-[#2C1810]">{item}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-3 border-t border-[#EFE2D0] pt-2.5">
                  <Link href={VOLUNTEER_ROUTES.codeOfConduct} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#5A4030] underline underline-offset-4 hover:text-[#B76B16]">
                    Read the full Code of Conduct <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>

        <div className="bg-gradient-to-r from-[#73532F] via-[#8B6A3E] to-[#73532F] px-5 py-3 text-center text-[13px] font-medium text-white sm:text-[14px]">
          Volunteer registration by Moksha Sewa · A Namo Gange Trust initiative
        </div>
      </main>

      <Footer />

      {/* Code of Conduct dialog (agreement happens here) */}
      {showConductModal && (
        <div
          data-lenis-prevent
          data-lenis-prevent-touch
          role="dialog"
          aria-modal="true"
          aria-label="Volunteer Code of Conduct"
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-black/65 p-2 sm:p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeConductModal();
          }}
        >
          <div
            data-lenis-prevent
            data-lenis-prevent-touch
            className="flex h-[calc(100dvh-1rem)] min-h-0 w-full flex-col overflow-hidden rounded-[12px] border border-[#C99A4B] bg-[#FBF8F2] shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:h-auto sm:max-h-[92dvh] sm:w-[min(960px,92vw)]"
          >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-[#C99A4B] bg-gradient-to-r from-[#2C1810] to-[#5A3B22] px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <h2 className="text-[15px] font-bold uppercase tracking-[0.04em] text-white sm:text-[16px]">Volunteer Code of Conduct</h2>
                <p className="mt-0.5 text-[12.5px] leading-snug text-[#EADCC8] sm:text-[13px]">Please review and agree to continue your registration</p>
              </div>
              <button
                type="button"
                onClick={closeConductModal}
                aria-label="Close code of conduct"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
              tabIndex={0}
              role="region"
              aria-label="Volunteer Code of Conduct details"
              className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain bg-[#FBF8F2] p-2 [-webkit-overflow-scrolling:touch] sm:p-3"
            >
              <ConductBanner compact />
              <ConductGrid compact />
              <ConductDeclaration
                compact
                asLink={false}
                submitLabel="Agree & Continue"
                onCheckedChange={updateConductAgreed}
                onSubmit={() => {
                  updateConductAgreed(true);
                  setShowConductModal(false);
                  if (submitAfterConductRef.current) {
                    submitAfterConductRef.current = false;
                    // Resume the submission the volunteer already started.
                    window.setTimeout(() => formRef.current?.requestSubmit(), 0);
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
