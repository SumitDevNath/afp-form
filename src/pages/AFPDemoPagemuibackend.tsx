import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useId,
  useRef,
  Fragment,
} from "react";
import type { ReactNode, MouseEvent } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  FormControl,
  FormHelperText,
  MenuItem,
  Select,
  Checkbox,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Switch,
  ToggleButton,
  ToggleButtonGroup,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  Autocomplete,
  Collapse,
  FormGroup,
  FormLabel,
  Stack,
  GlobalStyles,
} from "@mui/material";
import {
  AFPApiError,
  createAFPInvestigation,
  getAFPInvestigation,
  stableAFPJson,
  updateAFPInvestigation,
} from "./afpApi";
import { createORIRecord, getORIRecord, updateORIRecord } from "./oriApi";
import type { SelectChangeEvent } from "@mui/material";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import FlightOutlinedIcon from "@mui/icons-material/FlightOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";

import type { SxProps, Theme } from "@mui/material/styles";

function mergeAfpSx(...parts: SxProps<Theme>[]): SxProps<Theme> {
  return parts.flatMap((part) =>
    Array.isArray(part) ? part : [part],
  ) as SxProps<Theme>;
}
// Preserve the original element-level CSS defaults while using MUI Box.
const AFP_BOX_SIZING_SX: SxProps<Theme> = { boxSizing: "border-box" };
const AFP_HEADING_RESET_SX: SxProps<Theme> = {
  margin: 0,
  fontSize: "inherit",
  fontWeight: "inherit",
};
const AFP_PARAGRAPH_RESET_SX: SxProps<Theme> = { margin: 0 };
export const AFP_FONT_SIZE = {
  // Form & common headings
  submitButton: "0.85rem",
  screeningGuidance: "0.875rem",
  pageTitleMobile: "1.25rem",
  pageTitleDesktop: "1.5rem",
  pageSubtitle: "0.875rem",
  developmentPanelTitle: "0.95rem",
  developmentPanelDescription: "0.72rem",
  developmentJsonPreview: "0.72rem",
  sectionHeading: "18px",
  panelHeading: "16px",
  // Clinical information
  clinicalQuestion: "14px",
  clinicalDiagnosisLabel: "13px",
  clinicalDiagnosisInput: "0.82rem",
  // Signs & symptoms
  signsFacilityFieldLabel: "11px",
  signsQuestion: "14px",
  // Vaccination history
  vaccinationQuestion: "12px",
  vaccinationSourceDropdown: "0.76rem",
  vaccinationHeaderToggleLabel: "12px",
  vaccinationHiddenNotice: "0.875rem",
  vaccinationPostParalysisQuestion: "13px",
  vaccinationPostParalysisDateLabel: "11px",
  // Travel history
  travelHeaderToggleLabel: "12px",
  travelHiddenNotice: "0.875rem",
  travelNotificationQuestion: "12px",
  travelDateLabel: "12px",
  // Reflex examination
  reflexDiagramLabel: "11px",
  reflexMobileFieldLabel: "12px",
  reflexPanelSideBadge: "12px",
  reflexMobileSideHeading: "0.875rem",
  reflexDropdown: "13px",
  reflexDropdownOption: "13px",
  reflexDropdownValidation: "0.65rem",
  // Muscle strength
  muscleMobileColumnLabel: "10px",
  muscleDesktopColumnLabel: "11px",
  muscleFieldLabel: "12px",
  muscleValidationMessage: "0.69rem",
  muscleTableTitle: "13px",
  muscleDropdown: "0.72rem",
  muscleDropdownOption: "0.78rem",
  // Previous healthcare contacts
  contactFieldLabel: "12px",
  contactSideLabel: "12px",
  contactDropdownOption: "0.8rem",
  contactCardHeading: "14px",
  contactRemoveButton: "0.72rem",
  contactAddButton: "0.78rem",
  contactCategoryLabel: "12px",
  // Additional information
  additionalInformationDependentLabel: "12px",
  additionalInformationQuestion: "13px",
  additionalInformationToggleLabel: "12px",
  additionalInformationError: "0.75rem",
  additionalInformationNotice: "12px",
  // Shared form inputs & feedback
  textInput: "0.78rem",
  standardDropdown: "0.78rem",
  standardDropdownOption: "0.82rem",
  checkboxLabel: "0.75rem",
  dateHelperText: "0.75rem",
  dateInput: "0.78rem",
  inlineFieldError: "0.75rem",
  numberInput: "0.8rem",
  validatedFieldError: "0.75rem",
  yesNoButton: "0.75rem",
  yesNoPendingButton: "0.72rem",
  yesNoUnknownButton: "0.72rem",
} as const;
export const AFP_FONT_WEIGHT = {
  // Form & common headings
  submitButton: 700,
  pageTitle: 700,
  developmentPanelTitle: 700,
  sectionHeading: 700,
  panelHeading: 700,
  // Clinical information
  clinicalQuestion: 600,
  clinicalDiagnosisLabel: 500,
  clinicalDiagnosisInput: 400,
  // Signs & symptoms
  signsFacilityFieldLabel: 600,
  signsQuestion: 600,
  // Vaccination history
  vaccinationQuestion: 600,
  vaccinationSourceDropdown: 400,
  vaccinationHeaderToggleLabel: 600,
  vaccinationPostParalysisQuestion: 600,
  vaccinationPostParalysisDateLabel: 600,
  // Travel history
  travelHeaderToggleLabel: 600,
  travelNotificationQuestion: 600,
  travelDateLabel: 600,
  // Reflex examination
  reflexDiagramLabel: 600,
  reflexMobileFieldLabel: 600,
  reflexPanelSideBadge: 700,
  reflexMobileSideHeading: 700,
  reflexDropdown: 400,
  reflexDropdownOption: 400,
  // Muscle strength
  muscleMobileColumnLabel: 600,
  muscleDesktopColumnLabel: 700,
  muscleFieldLabel: 600,
  muscleTableTitle: 700,
  muscleDropdown: 400,
  muscleDropdownOption: 400,
  // Previous healthcare contacts
  contactFieldLabel: 600,
  contactSideLabel: 600,
  contactDropdownOption: 400,
  contactCardHeading: 700,
  contactAddButton: 700,
  contactCategoryLabel: 600,
  // Additional information
  additionalInformationDependentLabel: 600,
  additionalInformationQuestion: 700,
  additionalInformationToggleLabel: 600,
  additionalInformationNotice: 600,
  // Shared form inputs & feedback
  textInput: 400,
  standardDropdown: 400,
  standardDropdownOption: 400,
  dateInput: 400,
  numberInput: 400,
  yesNoButton: 500,
  yesNoButtonSelected: 600,
  yesNoPendingButton: 500,
  yesNoPendingButtonSelected: 600,
  yesNoUnknownButton: 500,
  yesNoUnknownButtonSelected: 600,
} as const;
// Shared, unchanged MUI v9 sx values reused across AFP/ORI sections.
const AFP_GLOBAL_FONT_RESET_SX: SxProps<Theme> = {
  "&, & *, & *::before, & *::after": { boxSizing: "border-box" },
  fontFamily:
    'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  lineHeight: 1.5,
  "& > :not([hidden]) ~ :not([hidden])": { marginTop: "16px" },
};
const AFP_PAGE_CONTAINER_SX: SxProps<Theme> = {
  "&, & *, & *::before, & *::after": { boxSizing: "border-box" },
  fontFamily:
    'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  lineHeight: 1.5,
  marginLeft: "auto",
  marginRight: "auto",
  width: "100%",
  maxWidth: "1400px",
  paddingLeft: "12px",
  paddingRight: "12px",
  paddingTop: "24px",
  paddingBottom: "24px",
  "@media (min-width: 640px)": {
    paddingLeft: "24px",
    paddingRight: "24px",
  },
  "@media (min-width: 1024px)": {
    paddingTop: "32px",
    paddingBottom: "32px",
  },
};
const AFP_PAGE_TITLE_SX: SxProps<Theme> = {
  color: "#173b69",
  fontSize: {
    xs: AFP_FONT_SIZE.pageTitleMobile,
    sm: AFP_FONT_SIZE.pageTitleDesktop,
  },
  fontWeight: AFP_FONT_WEIGHT.pageTitle,
};
const AFP_SAVED_RECORD_META_SX: SxProps<Theme> = {
  fontSize: "0.8rem",
  color: "text.secondary",
  overflowWrap: "anywhere",
};
const AFP_DEVELOPMENT_TITLE_SX: SxProps<Theme> = {
  color: "#173b69",
  fontSize: AFP_FONT_SIZE.developmentPanelTitle,
  fontWeight: AFP_FONT_WEIGHT.developmentPanelTitle,
};
const AFP_DEVELOPMENT_DESCRIPTION_SX: SxProps<Theme> = {
  mt: 0.25,
  color: "#64748b",
  fontSize: AFP_FONT_SIZE.developmentPanelDescription,
};
const AFP_JSON_PREVIEW_SX: SxProps<Theme> = {
  m: 0,
  p: 2,
  maxHeight: 600,
  overflow: "auto",
  backgroundColor: "#0f172a",
  color: "#e2e8f0",
  fontFamily: "Consolas, 'Courier New', monospace",
  fontSize: AFP_FONT_SIZE.developmentJsonPreview,
  lineHeight: 1.55,
  whiteSpace: "pre-wrap",
  wordBreak: "break-word",
};
const AFP_SECTION_CARD_SX: SxProps<Theme> = {
  overflow: "hidden",
  borderRadius: "12px",
  border: "1px solid",
  borderColor: "#d4e2ef",
  backgroundColor: "#ffffff",
  boxShadow: "0 1px 2px rgba(15,23,42,0.03)",
};
const AFP_SECTION_HEADER_SX: SxProps<Theme> = {
  borderBottom: "1px solid",
  borderColor: "#dce7f2",
  paddingLeft: "20px",
  paddingRight: "20px",
  paddingTop: "12px",
  paddingBottom: "12px",
  "@media (min-width: 640px)": {
    paddingLeft: "28px",
    paddingRight: "28px",
  },
};
const AFP_SECTION_TITLE_SX: SxProps<Theme> = {
  margin: "0px",
  fontSize: AFP_FONT_SIZE.sectionHeading,
  fontWeight: AFP_FONT_WEIGHT.sectionHeading,
  color: "#173b69",
};
const AFP_SECTION_BODY_PADDING_SX: SxProps<Theme> = {
  paddingLeft: "20px",
  paddingRight: "20px",
  paddingTop: "20px",
  paddingBottom: "20px",
  "@media (min-width: 640px)": {
    paddingLeft: "28px",
    paddingRight: "28px",
  },
};
const AFP_TWO_COLUMN_LAYOUT_SX: SxProps<Theme> = {
  display: "grid",
  gridTemplateColumns: "repeat(1, minmax(0, 1fr))",
  gap: "20px",
  "@media (min-width: 1280px)": {
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  },
};
const AFP_INLINE_INFO_ROW_SX: SxProps<Theme> = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  borderBottom: "1px solid",
  borderColor: "#d6e3f0",
  paddingBottom: "12px",
  "@media (min-width: 640px)": {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
};
const AFP_CLINICAL_HEADER_SX: SxProps<Theme> = {
  borderBottom: "1px solid",
  borderColor: "#e0e8f0",
  paddingLeft: "20px",
  paddingRight: "20px",
  paddingTop: "12px",
  paddingBottom: "12px",
  "@media (min-width: 640px)": {
    paddingLeft: "28px",
    paddingRight: "28px",
  },
};
const AFP_SCREENING_STATUS_PANEL_SX: SxProps<Theme> = {
  marginLeft: "20px",
  marginRight: "20px",
  marginBottom: "16px",
  borderRadius: "8px",
  border: "1px solid",
  borderColor: "#f0cf8c",
  backgroundColor: "#fff9ec",
  paddingLeft: "16px",
  paddingRight: "16px",
  paddingTop: "12px",
  paddingBottom: "12px",
  color: "#8a5a13",
  "@media (min-width: 640px)": {
    marginLeft: "28px",
    marginRight: "28px",
  },
};
const AFP_SUBSECTION_TITLE_SX: SxProps<Theme> = {
  margin: "0px",
  marginBottom: "16px",
  fontSize: AFP_FONT_SIZE.panelHeading,
  fontWeight: AFP_FONT_WEIGHT.panelHeading,
  color: "#173b69",
};
const AFP_TOGGLE_HEADER_SX: SxProps<Theme> = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  borderBottom: "1px solid",
  borderColor: "#dce7f2",
  paddingLeft: "20px",
  paddingRight: "20px",
  paddingTop: "12px",
  paddingBottom: "12px",
  "@media (min-width: 640px)": {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: "28px",
    paddingRight: "28px",
  },
};
const AFP_DATE_HELPER_SX: SxProps<Theme> = {
  minWidth: "0px",
  "& .MuiFormHelperText-root": {
    marginTop: "4px !important",
  },
};
const AFP_DROPDOWN_OPTION_SX: SxProps<Theme> = {
  fontSize: AFP_FONT_SIZE.standardDropdownOption,
  fontWeight: AFP_FONT_WEIGHT.standardDropdownOption,
};
const AFP_DATE_WRAPPER_SX: SxProps<Theme> = {
  minWidth: "0px",
  "& .MuiFormHelperText-root": { marginTop: "4px !important" },
};
// Shared presentation-only wrapper: still renders the same div and h2.
function AFPPlainSectionHeader({
  title,
  sx = AFP_SECTION_HEADER_SX,
}: {
  title: string;
  sx?: SxProps<Theme>;
}) {
  return (
    <Box component="div" sx={mergeAfpSx(AFP_BOX_SIZING_SX, sx)}>
      <Box
        component="h2"
        sx={mergeAfpSx(AFP_HEADING_RESET_SX, AFP_SECTION_TITLE_SX)}
      >
        {title}
      </Box>
    </Box>
  );
}

// ===== Merged source: afp.types(1).ts =====
export type YesNo = "yes" | "no" | null;
export type YesNoUnknown = "yes" | "no" | "unknown" | null;
export type YesNoPending = "yes" | "no" | "pending" | null;
export type AFPScreeningStatus = "pending" | "eligible" | "not_eligible";
// The specified operational cutoffs are calendar days, not calendar months.
export const AFP_NO_STOOL_AFTER_DAYS = 90;
export const AFP_INVESTIGATION_MAX_DAYS = 180;
export type AFPParalysisSite =
  | "right_arm"
  | "left_arm"
  | "right_leg"
  | "left_leg"
  | "neck"
  | "face"
  | "other";
export type VaccinationRecordSource = "card" | "history" | null;
export type ReflexScoreCode = "0" | "1+" | "2+" | "3+" | "4+" | null;
export type PlantarReflexValue = "flexor" | "extensor" | "equivocal" | null;
export type MuscleScore = 0 | 1 | 2 | 3 | 4 | 5 | null;
export type AFPFirstContactCategory =
  | "Regd doctor"
  | "GoB facility"
  | "Village doctor"
  | "NGO Clinic"
  | "Homeopath"
  | "Kabiraj"
  | "Imam"
  | "Pharmacist"
  | "HA"
  | "FWA"
  | "Other"
  | null;
export interface AFPClinicalInformation {
  paralysisPresent: YesNo;
  paralysisFlaccid: YesNo;
  paralysisSuddenOnset: YesNo;
  paralysisOnsetDate: string;
  paralysisCausedByInjury: YesNo;
  paralysisPresentAtBirth: YesNo;
}
export interface AFPHealthFacilityDetails {
  selectedFacilityOption: string;
  otherFacilityName: string;
  notificationDate: string;
  medicalRecordNumber: string;
}
export interface AFPSignsSymptoms {
  feverWhenParalysisBegan: YesNoUnknown;
  musclePainWhenParalysisBegan: YesNoUnknown;
  siteOfParalysis: AFPParalysisSite[];
  otherParalysisSite: string;
  paralysisAsymmetric: YesNoUnknown;
  paralysisMovedUpward: YesNoUnknown;
  sensationPresentAtParalysisSite: YesNoUnknown;
  childAtHealthFacility: YesNoUnknown;
  healthFacility: AFPHealthFacilityDetails;
}
export interface AFPVaccinationDoseEntry {
  recordSource: VaccinationRecordSource;
  numberOfDoses: number | null;
}
export interface AFPVaccinationHistory {
  available: boolean;
  opvCampaignDoses: AFPVaccinationDoseEntry;
  opvRoutineDoses: AFPVaccinationDoseEntry;
  lastOpvDoseBeforeParalysisDate: string;
  ipvDoses: AFPVaccinationDoseEntry;
  lastIpvDoseBeforeParalysisDate: string;
  opvGivenAfterParalysis: YesNoUnknown;
  opvAfterParalysisDate: string;
}
export interface AFPTravelHistory {
  travelOutsideAreaLast30Days: boolean;
  notifiedToConcernedDsfpSimo: boolean;
  notificationDate: string;
}
export interface AFPReflexScores {
  rightBiceps: ReflexScoreCode;
  leftBiceps: ReflexScoreCode;
  rightTriceps: ReflexScoreCode;
  leftTriceps: ReflexScoreCode;
  rightBrachioradialis: ReflexScoreCode;
  leftBrachioradialis: ReflexScoreCode;
  rightPatellar: ReflexScoreCode;
  leftPatellar: ReflexScoreCode;
  rightAchilles: ReflexScoreCode;
  leftAchilles: ReflexScoreCode;
}
export interface AFPReflexExamination {
  scores: AFPReflexScores;
  rightPlantarReflex: PlantarReflexValue;
  leftPlantarReflex: PlantarReflexValue;
}
export interface AFPMuscleStrengthPair {
  right: MuscleScore;
  left: MuscleScore;
}
export interface AFPUpperLimbMuscleStrength {
  flexWrist: AFPMuscleStrengthPair;
  extendWrist: AFPMuscleStrengthPair;
  flexElbow: AFPMuscleStrengthPair;
  extendElbow: AFPMuscleStrengthPair;
  flexShoulder: AFPMuscleStrengthPair;
  extendShoulder: AFPMuscleStrengthPair;
  handGrip: AFPMuscleStrengthPair;
}
export interface AFPLowerLimbMuscleStrength {
  flexHip: AFPMuscleStrengthPair;
  extendHip: AFPMuscleStrengthPair;
  flexKnee: AFPMuscleStrengthPair;
  extendKnee: AFPMuscleStrengthPair;
  flexAnkle: AFPMuscleStrengthPair;
  extendAnkle: AFPMuscleStrengthPair;
}
export interface AFPMuscleStrength {
  upperLimb: AFPUpperLimbMuscleStrength;
  lowerLimb: AFPLowerLimbMuscleStrength;
}
export interface AFPClinicalExamination {
  reflexes: AFPReflexExamination;
  muscleStrength: AFPMuscleStrength;
}
export interface AFPHealthcareContact {
  id: string;
  providerName: string;
  address: string;
  dateCaseVisited: string;
  alreadyInNetwork: YesNoUnknown;
  reportedCase: YesNo;
  actionTakenPlanned: string;
}
export interface AFPPreviousHealthcareContacts {
  contacts: AFPHealthcareContact[];
  firstContactCategory: AFPFirstContactCategory;
  firstContactCategoryOther: string;
  additionalComments: string;
  suspectedDiagnosis: string;
}
export interface AFPAdditionalInformation {
  searchForAdditionalCases: YesNoPending;
  additionalCasesIdentified: YesNo;
  numberOfAdditionalCases: number | null;
  outbreakResponseImmunizationDone: YesNoPending;
  numberOfChildrenVaccinated: number | null;
  outbreakResponseExplanation: string;
}
export interface AFPFormData {
  clinicalInformation: AFPClinicalInformation;
  screeningDiagnosis: string;
  signsSymptoms: AFPSignsSymptoms;
  vaccinationHistory: AFPVaccinationHistory;
  travelHistory: AFPTravelHistory;
  clinicalExamination: AFPClinicalExamination;
  previousHealthcareContacts: AFPPreviousHealthcareContacts;
}
// The ORI form has its own state and validation, independent of AFP submission.
export type AFPORIFormData = AFPAdditionalInformation;
export interface AFPFacilityOption {
  value: string;
  label: string;
}
export interface AFPSuspectedDiagnosisOption {
  value: string;
  label: string;
}
export const AFP_SUSPECTED_DIAGNOSIS_OPTIONS: AFPSuspectedDiagnosisOption[] = [
  { value: "Polio", label: "Poliomyelitis (Polio)" },
  { value: "GBS", label: "Guillain–Barré Syndrome (GBS)" },
  { value: "TM", label: "Transverse Myelitis (TM)" },
  { value: "Encephalitis", label: "Encephalitis" },
  { value: "Meningitis", label: "Meningitis" },
  { value: "Enterovirus", label: "Enterovirus" },
  { value: "Eco virus", label: "Echovirus" },
  { value: "Traumatic neuritis", label: "Traumatic Neuritis" },
  { value: "Tumor", label: "Tumor" },
  { value: "Paralytic disease", label: "Paralytic Disease" },
  { value: "Diphtheria neuropathy", label: "Diphtheritic Neuropathy" },
  { value: "Other", label: "Other (Specify)" },
];
export type AFPFormUpdater = (previous: AFPFormData) => AFPFormData;
export interface AFPInvestigationFormProps {
  value?: AFPFormData;
  onChange?: (data: AFPFormData) => void;
  readOnly?: boolean;
  facilityOptions?: AFPFacilityOption[];
  suspectedDiagnosisOptions?: AFPSuspectedDiagnosisOption[];
  onSubmit?: (data: AFPFormData) => Promise<{
    id: string;
  }>;
}
// ===== Merged source: afpDate.utils.ts =====
const DISPLAY_DATE_PATTERN = /^(\d{2})-(\d{2})-(\d{4})$/;
export function isValidDateFormat(value: string): boolean {
  return DISPLAY_DATE_PATTERN.test(value);
}
export function isValidCalendarDate(value: string): boolean {
  if (!isValidDateFormat(value)) {
    return false;
  }
  const match = DISPLAY_DATE_PATTERN.exec(value);
  if (!match) {
    return false;
  }
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}
export function parseDisplayDate(value: string): Date | null {
  if (!isValidCalendarDate(value)) {
    return null;
  }
  const [day, month, year] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}
export function isFutureDate(value: string): boolean {
  const date = parseDisplayDate(value);
  if (!date) {
    return false;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  return date > today;
}
export function convertNativeDateToDisplay(value: string): string {
  if (!value) {
    return "";
  }
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) {
    return "";
  }
  return `${day}-${month}-${year}`;
}
export function convertDisplayDateToNative(value: string): string {
  if (!isValidCalendarDate(value)) {
    return "";
  }
  const [day, month, year] = value.split("-");
  return `${year}-${month}-${day}`;
}
// ===== Merged source: afpScreening.utils.ts =====
// Compare calendar dates rather than elapsed hours, avoiding DST-related errors.
export function getAFPOnsetAgeDays(value: string): number | null {
  const onset = parseDisplayDate(value);
  if (!onset) return null;
  const today = new Date();
  const utcOnset = Date.UTC(
    onset.getFullYear(),
    onset.getMonth(),
    onset.getDate(),
  );
  const utcToday = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  return (utcToday - utcOnset) / 86400000;
}
export function getAFPScreeningStatus(
  clinicalInformation: AFPClinicalInformation,
): AFPScreeningStatus {
  const {
    paralysisPresent,
    paralysisFlaccid,
    paralysisSuddenOnset,
    paralysisOnsetDate,
    paralysisCausedByInjury,
    paralysisPresentAtBirth,
  } = clinicalInformation;
  const hasDisqualifyingAnswer =
    paralysisPresent === "no" ||
    paralysisFlaccid === "no" ||
    paralysisSuddenOnset === "no" ||
    paralysisCausedByInjury === "yes" ||
    paralysisPresentAtBirth === "yes";
  if (hasDisqualifyingAnswer) {
    return "not_eligible";
  }
  const allScreeningQuestionsAnswered =
    paralysisPresent !== null &&
    paralysisFlaccid !== null &&
    paralysisSuddenOnset !== null &&
    paralysisCausedByInjury !== null &&
    paralysisPresentAtBirth !== null;
  if (!allScreeningQuestionsAnswered) {
    return "pending";
  }
  const daysSinceOnset = getAFPOnsetAgeDays(paralysisOnsetDate);
  // Missing, invalid, or future dates do not establish eligibility.
  if (daysSinceOnset === null || daysSinceOnset < 0) {
    return "pending";
  }
  // The investigation remains eligible on day 180; after day 180 it is not.
  return daysSinceOnset <= AFP_INVESTIGATION_MAX_DAYS
    ? "eligible"
    : "not_eligible";
}
export function getAFPOnsetGuidance(
  paralysisOnsetDate: string,
): "no_investigation" | "investigate_without_stool" | null {
  const days = getAFPOnsetAgeDays(paralysisOnsetDate);
  if (days === null || days < 0) return null;
  if (days > AFP_INVESTIGATION_MAX_DAYS) return "no_investigation";
  if (days > AFP_NO_STOOL_AFTER_DAYS) return "investigate_without_stool";
  return null;
}
// ===== Merged source: afpFacilities.ts =====
export const AFP_OTHER_FACILITY_VALUE = "__other__";
export const AFP_DEMO_FACILITY_OPTIONS: AFPFacilityOption[] = [
  {
    value: "demo_facility_1",
    label: "Development Facility 1",
  },
  {
    value: "demo_facility_2",
    label: "Development Facility 2",
  },
  {
    value: "demo_facility_3",
    label: "Development Facility 3",
  },
];
export const AFP_OTHER_FACILITY_OPTION: AFPFacilityOption = {
  value: AFP_OTHER_FACILITY_VALUE,
  label: "Other / Not in list",
};
// ===== Merged source: afpHealthcareContacts.ts =====
export const FIRST_CONTACT_CATEGORY_OPTIONS: {
  value: Exclude<AFPFirstContactCategory, null>;
  label: string;
}[] = [
  {
    value: "Regd doctor",
    label: "Regd doctor",
  },
  {
    value: "GoB facility",
    label: "GoB facility",
  },
  {
    value: "Village doctor",
    label: "Village doctor",
  },
  {
    value: "NGO Clinic",
    label: "NGO Clinic",
  },
  {
    value: "Homeopath",
    label: "Homeopath",
  },
  {
    value: "Kabiraj",
    label: "Kabiraj",
  },
  {
    value: "Imam",
    label: "Imam",
  },
  {
    value: "Pharmacist",
    label: "Pharmacist",
  },
  {
    value: "HA",
    label: "Health Assistant (HA)",
  },
  {
    value: "FWA",
    label: "Family Welfare Assistant (FWA)",
  },
  {
    value: "Other",
    label: "Other (specify)",
  },
];
// ===== Merged source: afpMuscleStrength.ts =====
export interface MuscleStrengthOption {
  value: Exclude<MuscleScore, null>;
  label: string;
}
export const MUSCLE_STRENGTH_OPTIONS: MuscleStrengthOption[] = [
  {
    value: 0,
    label: "No muscle contraction",
  },
  {
    value: 1,
    label: "Barely detectable contraction",
  },
  {
    value: 2,
    label: "Active movement, not against gravity",
  },
  {
    value: 3,
    label: "Movement against gravity only",
  },
  {
    value: 4,
    label: "Movement vs. gravity + mild resistance",
  },
  {
    value: 5,
    label: "Movement vs. full resistance (NORMAL)",
  },
];
export const UPPER_LIMB_MUSCLE_FIELDS = [
  {
    key: "flexWrist",
    label: "Flex wrist",
  },
  {
    key: "extendWrist",
    label: "Extend wrist",
  },
  {
    key: "flexElbow",
    label: "Flex elbow",
  },
  {
    key: "extendElbow",
    label: "Extend elbow",
  },
  {
    key: "flexShoulder",
    label: "Flex shoulder",
  },
  {
    key: "extendShoulder",
    label: "Extend shoulder",
  },
  {
    key: "handGrip",
    label: "Hand Grip",
  },
] as const;
export const LOWER_LIMB_MUSCLE_FIELDS = [
  {
    key: "flexHip",
    label: "Flex hip",
  },
  {
    key: "extendHip",
    label: "Extend hip",
  },
  {
    key: "flexKnee",
    label: "Flex knee",
  },
  {
    key: "extendKnee",
    label: "Extend knee",
  },
  {
    key: "flexAnkle",
    label: "Flex ankle",
  },
  {
    key: "extendAnkle",
    label: "Extend ankle",
  },
] as const;
// ===== Merged source: afpReflexes.ts =====
export interface ReflexScoreOption {
  value: Exclude<ReflexScoreCode, null>;
  label: string;
}
export interface PlantarReflexOption {
  value: Exclude<PlantarReflexValue, null>;
  label: string;
}
export const REFLEX_SCORE_OPTIONS: ReflexScoreOption[] = [
  {
    value: "0",
    label: "No response",
  },
  {
    value: "1+",
    label: "Somewhat diminished; low normal",
  },
  {
    value: "2+",
    label: "Average; normal",
  },
  {
    value: "3+",
    label:
      "Brisker than average; possibly but not necessarily indicative of disease",
  },
  {
    value: "4+",
    label: "Very brisk; hyperactive",
  },
];
export const PLANTAR_REFLEX_OPTIONS: PlantarReflexOption[] = [
  {
    value: "flexor",
    label: "Flexor",
  },
  {
    value: "extensor",
    label: "Extensor",
  },
  {
    value: "equivocal",
    label: "Equivocal",
  },
];
// ===== Merged source: afpVaccination.ts =====
export interface VaccinationRecordSourceOption {
  value: VaccinationRecordSource;
  label: string;
}
export const VACCINATION_RECORD_SOURCE_OPTIONS: {
  value: Exclude<VaccinationRecordSource, null>;
  label: string;
}[] = [
  {
    value: "card",
    label: "By Card",
  },
  {
    value: "history",
    label: "By History",
  },
];
export const VACCINATION_DOSE_OPTIONS = Array.from(
  { length: 11 },
  (_, index) => ({
    value: String(index),
    label: String(index),
  }),
);
// Every score pair gets a fresh object; the serialized AFP structure is unchanged.
function createEmptyMusclePair(): AFPMuscleStrengthPair {
  return { right: null, left: null };
}
function buildMuscleStrengthMap<K extends string>(
  fields: readonly { key: K }[],
): Record<K, AFPMuscleStrengthPair> {
  return Object.fromEntries(
    fields.map(({ key }) => [key, createEmptyMusclePair()]),
  ) as Record<K, AFPMuscleStrengthPair>;
}

// AFP Context and initial state
export const createInitialAFPSignsSymptoms = (): AFPSignsSymptoms => ({
  feverWhenParalysisBegan: null,
  musclePainWhenParalysisBegan: null,
  siteOfParalysis: [],
  otherParalysisSite: "",
  paralysisAsymmetric: null,
  paralysisMovedUpward: null,
  sensationPresentAtParalysisSite: null,
  childAtHealthFacility: null,
  healthFacility: {
    selectedFacilityOption: "",
    otherFacilityName: "",
    notificationDate: "",
    medicalRecordNumber: "",
  },
});
function createEmptyVaccinationDose(): AFPVaccinationDoseEntry {
  return { recordSource: null, numberOfDoses: null };
}
export const createInitialAFPVaccinationHistory =
  (): AFPVaccinationHistory => ({
    available: false,
    opvCampaignDoses: createEmptyVaccinationDose(),
    opvRoutineDoses: createEmptyVaccinationDose(),
    lastOpvDoseBeforeParalysisDate: "",
    ipvDoses: createEmptyVaccinationDose(),
    lastIpvDoseBeforeParalysisDate: "",
    opvGivenAfterParalysis: null,
    opvAfterParalysisDate: "",
  });
export const createInitialAFPTravelHistory = (): AFPTravelHistory => ({
  travelOutsideAreaLast30Days: false,
  notifiedToConcernedDsfpSimo: false,
  notificationDate: "",
});
export const createInitialAFPClinicalExamination =
  (): AFPClinicalExamination => ({
    reflexes: {
      scores: {
        rightBiceps: null,
        leftBiceps: null,
        rightTriceps: null,
        leftTriceps: null,
        rightBrachioradialis: null,
        leftBrachioradialis: null,
        rightPatellar: null,
        leftPatellar: null,
        rightAchilles: null,
        leftAchilles: null,
      },
      rightPlantarReflex: null,
      leftPlantarReflex: null,
    },
    muscleStrength: {
      upperLimb: buildMuscleStrengthMap(UPPER_LIMB_MUSCLE_FIELDS),
      lowerLimb: buildMuscleStrengthMap(LOWER_LIMB_MUSCLE_FIELDS),
    },
  });
function createFrontendContactId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `contact-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
export const createInitialAFPHealthcareContact = () => ({
  id: createFrontendContactId(),
  providerName: "",
  address: "",
  dateCaseVisited: "",
  alreadyInNetwork: null,
  reportedCase: null,
  actionTakenPlanned: "",
});
export const createInitialAFPPreviousHealthcareContacts =
  (): AFPPreviousHealthcareContacts => ({
    contacts: [createInitialAFPHealthcareContact()],
    firstContactCategory: null,
    firstContactCategoryOther: "",
    additionalComments: "",
    suspectedDiagnosis: "",
  });
export const createInitialAFPFormData = (): AFPFormData => ({
  clinicalInformation: {
    paralysisPresent: null,
    paralysisFlaccid: null,
    paralysisSuddenOnset: null,
    paralysisOnsetDate: "",
    paralysisCausedByInjury: null,
    paralysisPresentAtBirth: null,
  },
  previousHealthcareContacts: createInitialAFPPreviousHealthcareContacts(),
  screeningDiagnosis: "",
  signsSymptoms: createInitialAFPSignsSymptoms(),
  vaccinationHistory: createInitialAFPVaccinationHistory(),
  travelHistory: createInitialAFPTravelHistory(),
  clinicalExamination: createInitialAFPClinicalExamination(),
});
export const createInitialAFPAdditionalInformation =
  (): AFPAdditionalInformation => ({
    searchForAdditionalCases: null,
    additionalCasesIdentified: null,
    numberOfAdditionalCases: null,
    outbreakResponseImmunizationDone: null,
    numberOfChildrenVaccinated: null,
    outbreakResponseExplanation: "",
  });
interface AFPFormContextValue {
  data: AFPFormData;
  updateData: (updater: AFPFormUpdater) => void;
  readOnly: boolean;
}
const AFPFormContext = createContext<AFPFormContextValue | null>(null);
interface AFPFormProviderProps {
  children: ReactNode;
  value?: AFPFormData;
  onChange?: (data: AFPFormData) => void;
  readOnly?: boolean;
}
export function AFPFormProvider({
  children,
  value,
  onChange,
  readOnly = false,
}: AFPFormProviderProps) {
  const [internalData, setInternalData] = useState<AFPFormData>(
    createInitialAFPFormData,
  );
  const isControlled = value !== undefined;
  const data = value ?? internalData;
  const updateData = useCallback(
    (updater: AFPFormUpdater) => {
      if (readOnly) {
        return;
      }
      if (isControlled) {
        const nextData = updater(data);
        onChange?.(nextData);
        return;
      }
      setInternalData((previous) => {
        const nextData = updater(previous);
        onChange?.(nextData);
        return nextData;
      });
    },
    [data, isControlled, onChange, readOnly],
  );
  const contextValue = useMemo<AFPFormContextValue>(
    () => ({
      data,
      updateData,
      readOnly,
    }),
    [data, updateData, readOnly],
  );
  return (
    <AFPFormContext.Provider value={contextValue}>
      {children}
    </AFPFormContext.Provider>
  );
}
export function useAFPForm(): AFPFormContextValue {
  const context = useContext(AFPFormContext);
  if (!context) {
    throw new Error("useAFPForm must be used inside AFPFormProvider");
  }
  return context;
}
// ===== Independent Outbreak Response Immunization (ORI) form context =====
interface AFPORIFormContextValue {
  data: AFPORIFormData;
  updateData: (updater: (previous: AFPORIFormData) => AFPORIFormData) => void;
  readOnly: boolean;
}
const AFPORIFormContext = createContext<AFPORIFormContextValue | null>(null);
function AFPORIFormProvider({
  children,
  value,
  onChange,
  readOnly = false,
}: {
  children: ReactNode;
  value: AFPORIFormData;
  onChange: (next: AFPORIFormData) => void;
  readOnly?: boolean;
}) {
  const updateData = useCallback(
    (updater: (previous: AFPORIFormData) => AFPORIFormData) => {
      if (!readOnly) onChange(updater(value));
    },
    [onChange, readOnly, value],
  );
  const context = useMemo(
    () => ({ data: value, updateData, readOnly }),
    [value, updateData, readOnly],
  );
  return (
    <AFPORIFormContext.Provider value={context}>
      {children}
    </AFPORIFormContext.Provider>
  );
}
function useAFPORIForm(): AFPORIFormContextValue {
  const context = useContext(AFPORIFormContext);
  if (!context) throw new Error("ORI fields must be inside AFPORIFormProvider");
  return context;
}
// ===== Merged source: afpValidation.ts =====
export type AFPValidationErrors = Record<string, string>;
export type AFPValidator<T> = (data: T) => AFPValidationErrors;
export function isAFPValueMissing(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  return false; // 0, false, and deliberately selected answers are valid.
}
export function requireAFPField(
  errors: AFPValidationErrors,
  fieldId: string,
  value: unknown,
  label: string,
): void {
  if (isAFPValueMissing(value)) {
    errors[fieldId] = `${label} is not filled in.`;
  }
}
export function combineAFPValidators<T>(
  ...validators: AFPValidator<T>[]
): AFPValidator<T> {
  return (data) =>
    Object.assign({}, ...validators.map((validate) => validate(data)));
}
export function scrollToFirstAFPError(errors: AFPValidationErrors): void {
  // DOM order, not object key order, decides which visible field is first.
  const fields = document.querySelectorAll<HTMLElement>("[data-afp-field]");
  for (const field of fields) {
    const id = field.dataset.afpField;
    if (!id || !errors[id] || field.getClientRects().length === 0) continue;
    field.scrollIntoView({ behavior: "smooth", block: "center" });
    const control = field.querySelector<HTMLElement>(
      'input:not([disabled]):not([aria-hidden="true"]), textarea:not([disabled]), [role="combobox"], button:not([disabled])',
    );
    control?.focus({ preventScroll: true });
    return;
  }
}
// ===== Merged source: AFPValidationContext.tsx =====
type AFPSaveFeedback = {
  severity: "success" | "error";
  message: string;
} | null;
interface AFPValidationContextValue {
  errors: AFPValidationErrors;
  attempted: boolean;
  isComplete: boolean;
  ready: boolean;
  isSubmitting: boolean;
  feedback: AFPSaveFeedback;
  submitForm: () => Promise<void>;
}
interface AFPValidationProviderProps<T> {
  children: ReactNode;
  data: T;
  validate: AFPValidator<T>;
  ready?: boolean;
  fullFormReady?: boolean;
  onSubmit?: (data: T) => Promise<{
    id: string;
  }>;
}
const AFPValidationContext = createContext<AFPValidationContextValue | null>(
  null,
);
export function AFPValidationProvider<T>({
  children,
  data,
  validate,
  ready = true,
  fullFormReady = false,
  onSubmit,
}: AFPValidationProviderProps<T>) {
  const [attempted, setAttempted] = useState(false);
  const [serverErrors, setServerErrors] = useState<AFPValidationErrors>({});
  const [feedback, setFeedback] = useState<AFPSaveFeedback>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLock = useRef(false);
  const latestData = useRef(data);
  // Backend errors and success messages must not describe edited values.
  useEffect(() => {
    latestData.current = data;
    setServerErrors({});
    setFeedback(null);
  }, [data]);
  const errors = useMemo<AFPValidationErrors>(() => {
    if (!attempted || !ready) return {};
    return {
      ...validate(data),
      ...serverErrors,
    };
  }, [attempted, data, ready, serverErrors, validate]);
  const isComplete =
    attempted &&
    ready &&
    fullFormReady &&
    !isSubmitting &&
    Object.keys(errors).length === 0 &&
    (!onSubmit || feedback?.severity === "success");
  const submitForm = useCallback(async () => {
    if (!ready || submitLock.current) return;
    setAttempted(true);
    setFeedback(null);
    setServerErrors({});
    // Step 1: The existing frontend validators remain authoritative
    // for UI-level validation.
    const localErrors = validate(data);
    if (Object.keys(localErrors).length > 0) {
      requestAnimationFrame(() => scrollToFirstAFPError(localErrors));
      return;
    }
    // Keep validation-only embedding backward compatible.
    if (!onSubmit) return;
    // Step 2: Prevent duplicate clicks and submit the current snapshot.
    submitLock.current = true;
    setIsSubmitting(true);
    const submittedData = data;
    try {
      const saved = await onSubmit(submittedData);
      if (latestData.current !== submittedData) {
        setFeedback({
          severity: "error",
          message:
            "A previous version was saved. Your current changes " +
            "are not yet saved; submit again.",
        });
      } else {
        setFeedback({
          severity: "success",
          message: `Saved to local PostgreSQL. Investigation ID: ${saved.id}`,
        });
      }
    } catch (error: unknown) {
      if (latestData.current !== submittedData) {
        setFeedback({
          severity: "error",
          message:
            "The form changed while a request was in progress. " +
            "Check the saved record before submitting again.",
        });
      } else if (error instanceof AFPApiError) {
        // Step 3: Merge backend errors with existing frontend error IDs.
        setServerErrors(error.fieldErrors);
        setFeedback({
          severity: "error",
          message:
            error.status === 422
              ? "Backend validation failed. Review the highlighted fields."
              : error.message,
        });
        if (Object.keys(error.fieldErrors).length > 0) {
          requestAnimationFrame(() => scrollToFirstAFPError(error.fieldErrors));
        }
      } else {
        setFeedback({
          severity: "error",
          message:
            "Unable to complete the local save. Check whether " +
            "the record was created before trying again.",
        });
      }
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  }, [data, onSubmit, ready, validate]);
  const value = useMemo<AFPValidationContextValue>(
    () => ({
      errors,
      attempted,
      isComplete,
      ready,
      isSubmitting,
      feedback,
      submitForm,
    }),
    [errors, attempted, isComplete, ready, isSubmitting, feedback, submitForm],
  );
  return (
    <AFPValidationContext.Provider value={value}>
      {children}
    </AFPValidationContext.Provider>
  );
}
export function useAFPValidation(): AFPValidationContextValue {
  const context = useContext(AFPValidationContext);
  if (!context) {
    throw new Error("useAFPValidation must be inside AFPValidationProvider");
  }
  return context;
}
// Shared validation for required categorical answers (preserves question order).
function validateRequiredAnswerQuestions<
  T extends object,
  K extends keyof T & string,
>(
  values: T,
  questions: readonly { number: number; field: K }[],
  errors: AFPValidationErrors,
  section: string,
  message: (number: number) => string,
): void {
  for (const { number, field } of questions) {
    if (isAFPValueMissing(values[field])) {
      errors[`${section}.${field}`] = message(number);
    }
  }
}

// ===== Merged source: validateClinicalInformation.ts =====
/** Only the Clinical Information section. Others will be added section-by-section. */
export function validateClinicalInformation(
  data: AFPFormData,
): AFPValidationErrors {
  const errors: AFPValidationErrors = {};
  const clinical = data.clinicalInformation;
  const clinicalQuestions = [
    { number: 1, field: "paralysisPresent" },
    { number: 2, field: "paralysisFlaccid" },
    { number: 3, field: "paralysisSuddenOnset" },
    { number: 5, field: "paralysisCausedByInjury" },
    { number: 6, field: "paralysisPresentAtBirth" },
  ] as const;
  validateRequiredAnswerQuestions(
    clinical,
    clinicalQuestions,
    errors,
    "clinicalInformation",
    (number) => `Please select Yes or No for question ${number}.`,
  );
  const dateKey = "clinicalInformation.paralysisOnsetDate";
  const date = clinical.paralysisOnsetDate;
  requireAFPField(errors, dateKey, date, "Date of paralysis onset");
  if (!errors[dateKey] && !isValidDateFormat(date)) {
    errors[dateKey] = "Enter date in DD-MM-YYYY format.";
  } else if (!errors[dateKey] && !isValidCalendarDate(date)) {
    errors[dateKey] = "Enter a valid calendar date.";
  } else if (!errors[dateKey] && isFutureDate(date)) {
    errors[dateKey] = "Future dates are not allowed.";
  }
  // 'Specify the diagnosis, if known' is intentionally optional.
  // Existing screening eligibility and dependent-data reset rules remain unchanged.
  return errors;
}
// ===== Merged source: validateSignsSymptoms.ts =====
export function validateSignsSymptoms(data: AFPFormData): AFPValidationErrors {
  const errors: AFPValidationErrors = {};
  // Do not validate sections hidden by AFP screening.
  if (getAFPScreeningStatus(data.clinicalInformation) !== "eligible") {
    return errors;
  }
  const signs = data.signsSymptoms;
  // Questions 1, 2, 4, 5, 6, 7
  const yesNoUnknownQuestions = [
    { number: 1, field: "feverWhenParalysisBegan" },
    { number: 2, field: "musclePainWhenParalysisBegan" },
    { number: 4, field: "paralysisAsymmetric" },
    { number: 5, field: "paralysisMovedUpward" },
    { number: 6, field: "sensationPresentAtParalysisSite" },
    { number: 7, field: "childAtHealthFacility" },
  ] as const;
  validateRequiredAnswerQuestions(
    signs,
    yesNoUnknownQuestions,
    errors,
    "signsSymptoms",
    (number) => `Please select Yes, No or Unknown for question ${number}.`,
  );
  // Question 3: Site of paralysis
  if (signs.siteOfParalysis.length === 0) {
    errors["signsSymptoms.siteOfParalysis"] =
      "Select at least one site of paralysis.";
  }
  // Required only if Other is checked.
  if (signs.siteOfParalysis.includes("other")) {
    requireAFPField(
      errors,
      "signsSymptoms.otherParalysisSite",
      signs.otherParalysisSite,
      "Other site of paralysis",
    );
  }
  // Question 7 dependent fields
  if (signs.childAtHealthFacility === "yes") {
    const facility = signs.healthFacility;
    if (facility.selectedFacilityOption === AFP_OTHER_FACILITY_VALUE) {
      requireAFPField(
        errors,
        "signsSymptoms.healthFacility.otherFacilityName",
        facility.otherFacilityName,
        "Facility name",
      );
    }
    // Date of notification
    const dateId = "signsSymptoms.healthFacility.notificationDate";
    const date = facility.notificationDate;
    // Optional date: validate format/range only when a value is entered.
    if (date.trim()) {
      if (!isValidDateFormat(date)) {
        errors[dateId] = "Enter date in DD-MM-YYYY format.";
      } else if (!isValidCalendarDate(date)) {
        errors[dateId] = "Enter a valid calendar date.";
      } else if (isFutureDate(date)) {
        errors[dateId] = "Future dates are not allowed.";
      }
    }
    // Hospital Record is optional; preserve the existing API key.
  }
  return errors;
}
// ===== Merged source: validateVaccinationHistory.ts =====
function validateDoseEntry(
  errors: AFPValidationErrors,
  fieldId: string,
  entry: AFPVaccinationDoseEntry,
): void {
  // Card / History is required.
  if (isAFPValueMissing(entry.recordSource)) {
    errors[`${fieldId}.recordSource`] = "Select source.";
  }
  // Zero doses is valid. Only null means unanswered.
  if (isAFPValueMissing(entry.numberOfDoses)) {
    errors[`${fieldId}.numberOfDoses`] = "Select doses.";
  }
}
function validateVaccinationDate(
  errors: AFPValidationErrors,
  fieldId: string,
  value: string,
  label: string,
  required: boolean,
): void {
  if (!value.trim()) {
    if (required) {
      errors[fieldId] = `${label} is not filled in.`;
    }
    return;
  }
  if (!isValidDateFormat(value)) {
    errors[fieldId] = "Enter date in DD-MM-YYYY format.";
    return;
  }
  if (!isValidCalendarDate(value)) {
    errors[fieldId] = "Enter a valid calendar date.";
    return;
  }
  if (isFutureDate(value)) {
    errors[fieldId] = "Future dates are not allowed.";
  }
}
export function validateVaccinationHistory(
  data: AFPFormData,
): AFPValidationErrors {
  const errors: AFPValidationErrors = {};
  // Vaccination History is hidden unless screening is eligible.
  if (getAFPScreeningStatus(data.clinicalInformation) !== "eligible") {
    return errors;
  }
  const vaccination = data.vaccinationHistory;
  // When unavailable, all dependent questions are excluded.
  if (!vaccination.available) {
    return errors;
  }
  // Question 1: OPV campaign doses.
  validateDoseEntry(
    errors,
    "vaccinationHistory.opvCampaignDoses",
    vaccination.opvCampaignDoses,
  );
  // Question 2: OPV routine doses.
  validateDoseEntry(
    errors,
    "vaccinationHistory.opvRoutineDoses",
    vaccination.opvRoutineDoses,
  );
  // Question 4: IPV doses.
  validateDoseEntry(
    errors,
    "vaccinationHistory.ipvDoses",
    vaccination.ipvDoses,
  );
  // Question 3: Last OPV date.
  const hasOpvDoses =
    (vaccination.opvCampaignDoses.numberOfDoses ?? 0) > 0 ||
    (vaccination.opvRoutineDoses.numberOfDoses ?? 0) > 0;
  validateVaccinationDate(
    errors,
    "vaccinationHistory.lastOpvDoseBeforeParalysisDate",
    vaccination.lastOpvDoseBeforeParalysisDate,
    "Date of last OPV dose",
    hasOpvDoses,
  );
  // Question 5: Last IPV date.
  const hasIpvDoses = (vaccination.ipvDoses.numberOfDoses ?? 0) > 0;
  validateVaccinationDate(
    errors,
    "vaccinationHistory.lastIpvDoseBeforeParalysisDate",
    vaccination.lastIpvDoseBeforeParalysisDate,
    "Date of last IPV dose",
    hasIpvDoses,
  );
  // Question 6: OPV given after paralysis onset.
  if (isAFPValueMissing(vaccination.opvGivenAfterParalysis)) {
    errors["vaccinationHistory.opvGivenAfterParalysis"] =
      "Please select Yes, No or Unknown for question 6.";
  }
  // Question 6 conditional date.
  if (vaccination.opvGivenAfterParalysis === "yes") {
    validateVaccinationDate(
      errors,
      "vaccinationHistory.opvAfterParalysisDate",
      vaccination.opvAfterParalysisDate,
      "Date of the OPV",
      true,
    );
  }
  return errors;
}
// ===== Merged source: validateTravelHistory.ts =====
export function validateTravelHistory(data: AFPFormData): AFPValidationErrors {
  const errors: AFPValidationErrors = {};
  // Travel History is hidden until screening is eligible.
  if (getAFPScreeningStatus(data.clinicalInformation) !== "eligible") {
    return errors;
  }
  const travel = data.travelHistory;
  // Travel History OFF: no visible dependent fields.
  if (!travel.travelOutsideAreaLast30Days) {
    return errors;
  }
  // DSFP / SIMO OFF: notification date is not applicable.
  if (!travel.notifiedToConcernedDsfpSimo) {
    return errors;
  }
  const fieldId = "travelHistory.notificationDate";
  const date = travel.notificationDate;
  // Required date
  requireAFPField(errors, fieldId, date, "Date of notification");
  if (errors[fieldId]) {
    return errors;
  }
  // Date format validation
  if (!isValidDateFormat(date)) {
    errors[fieldId] = "Enter date in DD-MM-YYYY format.";
    return errors;
  }
  // Calendar date validation
  if (!isValidCalendarDate(date)) {
    errors[fieldId] = "Enter a valid calendar date.";
    return errors;
  }
  // Future date validation
  if (isFutureDate(date)) {
    errors[fieldId] = "Future dates are not allowed.";
  }
  return errors;
}
// ===== Merged source: validateClinicalExamination.ts =====
export function validateClinicalExamination(
  data: AFPFormData,
): AFPValidationErrors {
  const errors: AFPValidationErrors = {};
  // Clinical Examination is hidden unless screening is eligible.
  if (getAFPScreeningStatus(data.clinicalInformation) !== "eligible") {
    return errors;
  }
  const examination = data.clinicalExamination;
  // =========================================================
  // REFLEXES: TEN BILATERAL SCORES
  // =========================================================
  for (const field of Object.keys(examination.reflexes.scores) as Array<
    keyof AFPReflexScores
  >) {
    if (isAFPValueMissing(examination.reflexes.scores[field])) {
      errors[`clinicalExamination.reflexes.scores.${field}`] =
        "Select reflex score.";
    }
  }
  // =========================================================
  // PLANTAR REFLEXES
  // =========================================================
  for (const field of ["rightPlantarReflex", "leftPlantarReflex"] as const) {
    if (isAFPValueMissing(examination.reflexes[field])) {
      errors[`clinicalExamination.reflexes.${field}`] =
        "Select plantar reflex.";
    }
  }
  // =========================================================
  // UPPER-LIMB MUSCLE STRENGTH
  // =========================================================
  for (const { key } of UPPER_LIMB_MUSCLE_FIELDS) {
    const pair = examination.muscleStrength.upperLimb[key];
    for (const side of ["right", "left"] as const) {
      if (isAFPValueMissing(pair[side])) {
        errors[`clinicalExamination.muscleStrength.upperLimb.${key}.${side}`] =
          "Select a score.";
      }
    }
  }
  // =========================================================
  // LOWER-LIMB MUSCLE STRENGTH
  // =========================================================
  for (const { key } of LOWER_LIMB_MUSCLE_FIELDS) {
    const pair = examination.muscleStrength.lowerLimb[key];
    for (const side of ["right", "left"] as const) {
      if (isAFPValueMissing(pair[side])) {
        errors[`clinicalExamination.muscleStrength.lowerLimb.${key}.${side}`] =
          "Select a score.";
      }
    }
  }
  return errors;
}
// ===== Merged source: validatePreviousHealthcareContacts.ts =====
function validateContact(
  errors: AFPValidationErrors,
  contact: AFPHealthcareContact,
): void {
  const dateId = `previousHealthcareContacts.contacts.${contact.id}.dateCaseVisited`;
  const date = contact.dateCaseVisited;
  // All contact fields are optional, but supplied dates must be valid.
  if (date.trim()) {
    if (!isValidDateFormat(date)) {
      errors[dateId] = "Enter DD-MM-YYYY.";
    } else if (!isValidCalendarDate(date)) {
      errors[dateId] = "Invalid calendar date.";
    } else if (isFutureDate(date)) {
      errors[dateId] = "No future dates.";
    }
  }
}
export function validatePreviousHealthcareContacts(
  data: AFPFormData,
): AFPValidationErrors {
  const errors: AFPValidationErrors = {};
  if (getAFPScreeningStatus(data.clinicalInformation) !== "eligible") {
    return errors;
  }
  const history = data.previousHealthcareContacts;
  for (const contact of history.contacts) validateContact(errors, contact);
  // Only suspected diagnosis is required in this section, even when
  // the diagnosis-options API has not yet been configured.
  requireAFPField(
    errors,
    "previousHealthcareContacts.suspectedDiagnosis",
    history.suspectedDiagnosis,
    "Suspected diagnosis",
  );
  // "Other" is only a temporary selection. The actual disease name is stored
  // in suspectedDiagnosis, preserving the existing backend request shape.
  if (history.suspectedDiagnosis === "Other") {
    errors["previousHealthcareContacts.suspectedDiagnosisOther"] =
      "Enter the other suspected disease.";
  }
  return errors;
}
// ===== Merged source: validateAdditionalInformation.ts =====
export function validateAdditionalInformation(
  additional: AFPORIFormData,
): AFPValidationErrors {
  const errors: AFPValidationErrors = {};
  // ORI is independently validated on /ori, not gated by AFP screening.
  // QUESTION 1
  requireAFPField(
    errors,
    "additionalInformation.searchForAdditionalCases",
    additional.searchForAdditionalCases,
    "Search for additional AFP cases",
  );
  // Additional cases count is required only when
  // the first question is Yes and the toggle is ON.
  if (
    additional.searchForAdditionalCases === "yes" &&
    additional.additionalCasesIdentified === "yes"
  ) {
    requireAFPField(
      errors,
      "additionalInformation.numberOfAdditionalCases",
      additional.numberOfAdditionalCases,
      "Number of additional AFP cases",
    );
  }
  // QUESTION 2
  requireAFPField(
    errors,
    "additionalInformation.outbreakResponseImmunizationDone",
    additional.outbreakResponseImmunizationDone,
    "Outbreak response immunization",
  );
  // Number of vaccinated children is required only
  // when outbreak response immunization is Yes.
  if (additional.outbreakResponseImmunizationDone === "yes") {
    requireAFPField(
      errors,
      "additionalInformation.numberOfChildrenVaccinated",
      additional.numberOfChildrenVaccinated,
      "Number of children vaccinated",
    );
  }
  // Explanation is required only when
  // outbreak response immunization is No.
  if (additional.outbreakResponseImmunizationDone === "no") {
    requireAFPField(
      errors,
      "additionalInformation.outbreakResponseExplanation",
      additional.outbreakResponseExplanation,
      "Explanation",
    );
  }
  return errors;
}
// ===== Merged source: AFPValidationBridge.tsx =====
interface Props {
  children: ReactNode;
  fullFormReady?: boolean;
  onSubmit?: (data: AFPFormData) => Promise<{
    id: string;
  }>;
}
function AFPValidationBridge({
  children,
  fullFormReady = true,
  onSubmit,
}: Props) {
  const { data } = useAFPForm();
  const validateCompletedSections = useMemo(
    () =>
      combineAFPValidators<AFPFormData>(
        validateClinicalInformation,
        validateSignsSymptoms,
        validateVaccinationHistory,
        validateTravelHistory,
        validateClinicalExamination,
        validatePreviousHealthcareContacts,
      ),
    [],
  );
  return (
    <AFPValidationProvider
      data={data}
      validate={validateCompletedSections}
      ready
      fullFormReady={fullFormReady}
      onSubmit={onSubmit}
    >
      {children}
    </AFPValidationProvider>
  );
}
// Submit control
function AFPSubmitButton({
  label = "Submit Form",
}: {
  label?: string;
} = {}) {
  const investigationContext = useContext(AFPFormContext);
  const oriContext = useContext(AFPORIFormContext);
  const readOnly =
    investigationContext?.readOnly ?? oriContext?.readOnly ?? false;
  const { submitForm, isComplete, ready, isSubmitting, feedback } =
    useAFPValidation();
  return (
    <Box
      component="div"
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
        display: "flex",
        justifyContent: "flex-end",
        paddingTop: "20px",
        paddingBottom: "20px",
      })}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 1,
          width: "100%",
        }}
      >
        <Button
          type="button"
          variant="contained"
          disabled={!ready || readOnly || isSubmitting}
          onClick={() => {
            void submitForm();
          }}
          startIcon={isComplete ? <CheckCircleOutlinedIcon /> : undefined}
          sx={{
            minWidth: 160,
            minHeight: 44,
            px: 3,
            borderRadius: "8px",
            textTransform: "none",
            fontSize: AFP_FONT_SIZE.submitButton,
            fontWeight: AFP_FONT_WEIGHT.submitButton,
            bgcolor: isComplete ? "success.main" : "#173b69",
            transform: isComplete ? "scale(1.04)" : "scale(1)",
            transition: "background-color 180ms, transform 180ms",
            "&:hover": {
              bgcolor: isComplete ? "success.dark" : "#245081",
            },
          }}
        >
          {isSubmitting ? "Saving..." : label}
        </Button>

        {feedback && (
          <Alert
            severity={feedback.severity}
            variant="outlined"
            role={feedback.severity === "error" ? "alert" : "status"}
            aria-live={feedback.severity === "error" ? "assertive" : "polite"}
            sx={{
              width: "fit-content",
              maxWidth: "100%",
              borderRadius: "8px",
              fontSize: "0.8rem",
              overflowWrap: "anywhere",
              "& .MuiAlert-message": { overflowWrap: "anywhere" },
            }}
          >
            {feedback.message}
          </Alert>
        )}
      </Box>
    </Box>
  );
}
// Investigation form
interface AFPFormContentProps {
  facilityOptions?: AFPFacilityOption[];
  suspectedDiagnosisOptions?: AFPSuspectedDiagnosisOption[];
}
function AFPFormContent({
  facilityOptions,
  suspectedDiagnosisOptions,
}: AFPFormContentProps) {
  const { data } = useAFPForm();
  const screeningStatus = getAFPScreeningStatus(data.clinicalInformation);
  return (
    <Box
      component="div"
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_GLOBAL_FONT_RESET_SX)}
    >
      <ClinicalInformationSection />

      <Collapse in={screeningStatus === "pending"} unmountOnExit>
        <Alert
          severity="info"
          variant="outlined"
          sx={{
            borderRadius: "8px",
            fontSize: AFP_FONT_SIZE.screeningGuidance,
            lineHeight: 1.5,
          }}
        >
          Complete the AFP screening questions to continue the investigation.
        </Alert>
      </Collapse>

      {screeningStatus === "eligible" && (
        <>
          <SignsSymptomsSection facilityOptions={facilityOptions} />
          <VaccinationHistorySection />
          <TravelHistorySection />
          <ClinicalExaminationSection />
          <PreviousHealthcareContactsSection
            suspectedDiagnosisOptions={suspectedDiagnosisOptions}
          />
        </>
      )}

      {/* Validation pilot: currently validates Clinical Information only. */}
      <AFPSubmitButton />
    </Box>
  );
}
export function AFPInvestigationForm({
  value,
  onChange,
  readOnly = false,
  facilityOptions,
  suspectedDiagnosisOptions = AFP_SUSPECTED_DIAGNOSIS_OPTIONS,
  onSubmit,
}: AFPInvestigationFormProps) {
  return (
    <AFPFormProvider value={value} onChange={onChange} readOnly={readOnly}>
      <AFPValidationBridge onSubmit={onSubmit}>
        <AFPFormContent
          facilityOptions={facilityOptions}
          suspectedDiagnosisOptions={suspectedDiagnosisOptions}
        />
      </AFPValidationBridge>
    </AFPFormProvider>
  );
}
// Demo page
const demoFacilityOptions: AFPFacilityOption[] = [
  {
    value: "development-facility-1",
    label: "Development Facility 1",
  },
  {
    value: "development-facility-2",
    label: "Development Facility 2",
  },
];
function AFPInvestigationDemoPage() {
  const [afpData, setAfpData] = useState<AFPFormData>(createInitialAFPFormData);
  // Record identity is kept in memory for this local demo only.
  const savedIdRef = useRef<string | null>(null);
  const lastSubmittedJson = useRef<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [verification, setVerification] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const handleApiSubmit = useCallback(async (payload: AFPFormData) => {
    // First save creates a record; later saves update that record.
    // Never retry POST automatically.
    const record = savedIdRef.current
      ? await updateAFPInvestigation(savedIdRef.current, payload)
      : await createAFPInvestigation(payload);
    savedIdRef.current = record.id;
    lastSubmittedJson.current = stableAFPJson(payload);
    setSavedId(record.id);
    setVerification(null);
    return { id: record.id };
  }, []);
  const verifySavedRecord = useCallback(async () => {
    const id = savedIdRef.current;
    if (!id || verifying) return;
    setVerifying(true);
    setVerification(null);
    try {
      const record = await getAFPInvestigation<AFPFormData>(id);
      setVerification(
        stableAFPJson(record.data) === lastSubmittedJson.current
          ? "Verified: PostgreSQL matches the last successful submission."
          : "Mismatch: stored data differs from the last successful submission.",
      );
    } catch (error: unknown) {
      setVerification(
        error instanceof AFPApiError
          ? error.message
          : "Could not verify the saved record.",
      );
    } finally {
      setVerifying(false);
    }
  }, [verifying]);
  return (
    <Box component="main" sx={AFP_PAGE_CONTAINER_SX}>
      <GlobalStyles styles={{ body: { margin: 0 } }} />
      <Box sx={{ marginBottom: "24px" }}>
        <Typography component="h1" sx={AFP_PAGE_TITLE_SX}>
          Acute Flaccid Paralysis (AFP)
        </Typography>

        <Typography
          sx={{
            mt: 0.5,
            color: "#64748b",
            fontSize: AFP_FONT_SIZE.pageSubtitle,
          }}
        >
          Case Investigation Form — Frontend Part
        </Typography>
      </Box>

      <AFPInvestigationForm
        value={afpData}
        onChange={setAfpData}
        facilityOptions={demoFacilityOptions}
        onSubmit={handleApiSubmit}
      />

      {savedId && (
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{
            mt: 2,
            alignItems: { xs: "flex-start", sm: "center" },
            flexWrap: "wrap",
          }}
        >
          <Typography sx={AFP_SAVED_RECORD_META_SX}>
            Local investigation ID: {savedId}
          </Typography>

          <Button
            size="small"
            variant="outlined"
            disabled={verifying}
            onClick={() => {
              void verifySavedRecord();
            }}
          >
            {verifying ? "Verifying..." : "Verify saved data (GET)"}
          </Button>

          {verification && (
            <Typography role="status" sx={{ fontSize: "0.8rem" }}>
              {verification}
            </Typography>
          )}
        </Stack>
      )}

      <Accordion
        disableGutters
        elevation={0}
        sx={{
          mt: 4,
          border: "1px solid #e2e8f0",
          borderRadius: "12px !important",
          overflow: "hidden",
          "&:before": { display: "none" },
        }}
      >
        <AccordionSummary
          aria-controls="afp-development-state-content"
          id="afp-development-state-header"
          expandIcon={
            <Box component="span" aria-hidden="true" sx={{ fontSize: 16 }}>
              ▾
            </Box>
          }
          sx={{ backgroundColor: "#f8fafc", minHeight: 54 }}
        >
          <Box>
            <Typography component="h2" sx={AFP_DEVELOPMENT_TITLE_SX}>
              Development State
            </Typography>
            <Typography sx={AFP_DEVELOPMENT_DESCRIPTION_SX}>
              Frontend-only JSON preview. This is not an API payload.
            </Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails id="afp-development-state-content" sx={{ p: 0 }}>
          <Box component="pre" sx={AFP_JSON_PREVIEW_SX}>
            {JSON.stringify(afpData, null, 2)}
          </Box>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}
// Original public type exports retained.
// ===== Merged source: AdditionalInformationSection(2).tsx =====
// =========================================================
// TYPES
// =========================================================
interface NumberQuestionRowProps extends NumberFieldProps {
  label: string;
  sx: SxProps<Theme>;
  fieldId: string;
}
interface QuestionCardProps {
  number: number;
  label: string;
  value: YesNoPending;
  onChange: (value: YesNoPending) => void;
  ariaLabel: string;
  disabled?: boolean;
  children?: ReactNode;
  // NEW: Validation
  fieldId: string;
  error?: string;
}
// =========================================================
// SHARED STYLING — UNCHANGED
// =========================================================
const dependentLabelClass = {
  paddingTop: "8px",
  fontSize: AFP_FONT_SIZE.additionalInformationDependentLabel,
  fontWeight: AFP_FONT_WEIGHT.additionalInformationDependentLabel,
  color: "#173b69",
};
const countRowClass = {
  display: "grid",
  gap: "8px",
  "@media (min-width: 640px)": {
    gridTemplateColumns: "max-content 140px",
    alignItems: "flex-start",
  },
};
// =========================================================
// NUMBER QUESTION ROW
// NEW: MUI ERROR + INLINE MESSAGE
// =========================================================
function NumberQuestionRow({
  label,
  sx,
  fieldId,
  errorMessage = "",
  ...fieldProps
}: NumberQuestionRowProps) {
  return (
    <ValidatedField
      fieldId={fieldId}
      error={errorMessage}
      sx={{ "& .MuiFormHelperText-root": { marginTop: "4px !important" } }}
    >
      <Box component="div" sx={mergeAfpSx(AFP_BOX_SIZING_SX, sx)}>
        <FieldLabel fieldId={fieldId} sx={dependentLabelClass}>
          {label}
        </FieldLabel>

        <NumberField {...fieldProps} error={Boolean(errorMessage)} />
      </Box>
    </ValidatedField>
  );
}
// =========================================================
// QUESTION CARD
// NEW: MUI YES / NO / PENDING VALIDATION
// =========================================================
function QuestionCard({
  number,
  label,
  value,
  onChange,
  ariaLabel,
  disabled = false,
  children,
  fieldId,
  error = "",
}: QuestionCardProps) {
  return (
    <Box
      component="div"
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
        borderRadius: "12px",
        border: "1px solid",
        borderColor: "#d6e3f0",
        backgroundColor: "#f5f9fd",
        padding: "16px",
        "@media (min-width: 640px)": { padding: "20px" },
      })}
    >
      <ValidatedField fieldId={fieldId} error={error}>
        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
            display: "grid",
            gap: "12px",
            "@media (min-width: 1024px)": {
              gridTemplateColumns: "minmax(0,1fr) auto",
              alignItems: "flex-start",
            },
          })}
        >
          <FieldLabel
            fieldId={fieldId}
            component="p"
            sx={{
              margin: "0px",
              paddingTop: "8px",
              fontSize: AFP_FONT_SIZE.additionalInformationQuestion,
              fontWeight: AFP_FONT_WEIGHT.additionalInformationQuestion,
              lineHeight: "20px",
              color: "#173b69",
            }}
          >
            {number}. {label}
          </FieldLabel>

          <YesNoPendingField
            value={value}
            onChange={onChange}
            disabled={disabled}
            ariaLabel={ariaLabel}
            error={Boolean(error)}
            errorId={`${fieldId}-error`}
          />
        </Box>
      </ValidatedField>

      {children}
    </Box>
  );
}
// =========================================================
// ADDITIONAL INFORMATION SECTION
// =========================================================
function AdditionalInformationSection() {
  const { data, updateData, readOnly } = useAFPORIForm();
  // NEW: Shared Submit Form validation.
  const { errors, attempted } = useAFPValidation();
  const additional = data;
  // Existing local touched states — unchanged.
  const [additionalCountTouched, setAdditionalCountTouched] = useState(false);
  const [vaccinatedCountTouched, setVaccinatedCountTouched] = useState(false);
  const [explanationTouched, setExplanationTouched] = useState(false);
  const updateAdditional = (
    updater: (previous: AFPAdditionalInformation) => AFPAdditionalInformation,
  ) => {
    updateData(updater);
  };
  const updateAdditionalField = <K extends keyof AFPAdditionalInformation>(
    field: K,
    value: AFPAdditionalInformation[K],
  ) => {
    updateAdditional((previous) => ({
      ...previous,
      [field]: value,
    }));
  };
  // Question 1: Search for additional AFP cases
  const updateSearchStatus = (value: YesNoPending) => {
    updateAdditional((previous) => ({
      ...previous,
      searchForAdditionalCases: value,
      additionalCasesIdentified:
        value === "yes" ? previous.additionalCasesIdentified : null,
      numberOfAdditionalCases:
        value === "yes" ? previous.numberOfAdditionalCases : null,
    }));
    if (value !== "yes") {
      setAdditionalCountTouched(false);
    }
  };
  // Question 1: Additional AFP cases toggle
  const updateAdditionalCasesIdentified = (value: YesNo) => {
    updateAdditional((previous) => ({
      ...previous,
      additionalCasesIdentified: value,
      numberOfAdditionalCases:
        value === "yes" ? previous.numberOfAdditionalCases : null,
    }));
    if (value !== "yes") {
      setAdditionalCountTouched(false);
    }
  };
  // Question 2: Outbreak response immunization
  const updateOutbreakResponse = (value: YesNoPending) => {
    updateAdditional((previous) => ({
      ...previous,
      outbreakResponseImmunizationDone: value,
      numberOfChildrenVaccinated:
        value === "yes" ? previous.numberOfChildrenVaccinated : null,
      outbreakResponseExplanation:
        value === "no" ? previous.outbreakResponseExplanation : "",
    }));
    if (value !== "yes") {
      setVaccinatedCountTouched(false);
    }
    if (value !== "no") {
      setExplanationTouched(false);
    }
  };
  // =========================================================
  // VALIDATION FIELD IDS
  // =========================================================
  const searchStatusId = "additionalInformation.searchForAdditionalCases";
  const additionalCountId = "additionalInformation.numberOfAdditionalCases";
  const outbreakResponseId =
    "additionalInformation.outbreakResponseImmunizationDone";
  const vaccinatedCountId = "additionalInformation.numberOfChildrenVaccinated";
  const explanationId = "additionalInformation.outbreakResponseExplanation";
  // =========================================================
  // VALIDATION ERRORS
  //
  // Submission errors take priority.
  // Existing blur-time validation is retained.
  // =========================================================
  const searchStatusError = errors[searchStatusId] ?? "";
  const outbreakResponseError = errors[outbreakResponseId] ?? "";
  const additionalCountError = attempted
    ? errors[additionalCountId] ||
      (additionalCountTouched &&
      additional.additionalCasesIdentified === "yes" &&
      additional.numberOfAdditionalCases === null
        ? "Enter how many additional AFP cases were identified."
        : "")
    : "";
  const vaccinatedCountError = attempted
    ? errors[vaccinatedCountId] ||
      (vaccinatedCountTouched &&
      additional.outbreakResponseImmunizationDone === "yes" &&
      additional.numberOfChildrenVaccinated === null
        ? "Enter how many children were vaccinated."
        : "")
    : "";
  const explanationError = attempted
    ? errors[explanationId] ||
      (explanationTouched &&
      additional.outbreakResponseImmunizationDone === "no" &&
      !additional.outbreakResponseExplanation.trim()
        ? "Please explain why outbreak response immunization was not done."
        : "")
    : "";
  // =========================================================
  // SECTION UI — ORIGINAL LAYOUT PRESERVED
  // =========================================================
  return (
    <Box
      component="section"
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_SECTION_CARD_SX)}
    >
      {/* SECTION HEADER */}
      <AFPPlainSectionHeader
        title="Outbreak response immunization (ORI)"
        sx={AFP_SECTION_HEADER_SX}
      />

      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_SECTION_BODY_PADDING_SX)}
      >
        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_TWO_COLUMN_LAYOUT_SX)}
        >
          {/* ===============================================
            QUESTION 1
           =============================================== */}

          <QuestionCard
            number={1}
            label="Search for additional AFP cases?"
            value={additional.searchForAdditionalCases}
            onChange={updateSearchStatus}
            disabled={readOnly}
            ariaLabel="Search for additional AFP cases"
            fieldId={searchStatusId}
            error={searchStatusError}
          >
            {additional.searchForAdditionalCases === "yes" && (
              <Box
                component="div"
                sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
                  marginTop: "16px",
                  width: "max-content",
                  borderRadius: "8px",
                  border: "1px solid",
                  borderColor: "#cbdced",
                  backgroundColor: "#eff6ff",
                  paddingLeft: "16px",
                  paddingRight: "16px",
                  paddingTop: "16px",
                  paddingBottom: "16px",
                  "@media (min-width: 640px)": {
                    paddingLeft: "20px",
                    paddingRight: "20px",
                  },
                })}
              >
                {/* ADDITIONAL AFP CASES TOGGLE */}

                <Box
                  component="div"
                  sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_INLINE_INFO_ROW_SX)}
                >
                  <Box
                    component="p"
                    sx={mergeAfpSx(AFP_PARAGRAPH_RESET_SX, {
                      fontSize: AFP_FONT_SIZE.additionalInformationToggleLabel,
                      fontWeight:
                        AFP_FONT_WEIGHT.additionalInformationToggleLabel,
                      lineHeight: "20px",
                      color: "#173b69",
                    })}
                  >
                    Additional AFP cases identified?
                  </Box>

                  <ToggleSwitch
                    checked={additional.additionalCasesIdentified === "yes"}
                    onChange={(checked) =>
                      updateAdditionalCasesIdentified(checked ? "yes" : "no")
                    }
                    disabled={readOnly}
                    ariaLabel="Additional AFP cases identified"
                  />
                </Box>

                {/* CONDITIONAL NUMBER FIELD */}

                {additional.additionalCasesIdentified === "yes" && (
                  <NumberQuestionRow
                    sx={{
                      marginTop: "16px",
                      display: "grid",
                      gap: "20px",
                      "@media (min-width: 640px)": {
                        gridTemplateColumns: "max-content 140px",
                        alignItems: "flex-start",
                      },
                    }}
                    fieldId={additionalCountId}
                    label="How many?"
                    value={additional.numberOfAdditionalCases}
                    onChange={(value) =>
                      updateAdditionalField("numberOfAdditionalCases", value)
                    }
                    disabled={readOnly}
                    ariaLabel="Number of additional AFP cases identified"
                    onTouched={() => setAdditionalCountTouched(true)}
                    errorMessage={additionalCountError}
                  />
                )}
              </Box>
            )}
          </QuestionCard>

          {/* ===============================================
            QUESTION 2
           =============================================== */}

          <QuestionCard
            number={2}
            label="Outbreak response immunization done?"
            value={additional.outbreakResponseImmunizationDone}
            onChange={updateOutbreakResponse}
            disabled={readOnly}
            ariaLabel="Outbreak response immunization done"
            fieldId={outbreakResponseId}
            error={outbreakResponseError}
          >
            {/* CONDITIONAL VACCINATED COUNT */}

            {additional.outbreakResponseImmunizationDone === "yes" && (
              <NumberQuestionRow
                sx={mergeAfpSx(
                  {
                    marginTop: "16px",
                    borderTop: "1px solid",
                    borderColor: "#dce6f0",
                    paddingTop: "16px",
                  },
                  countRowClass,
                )}
                fieldId={vaccinatedCountId}
                label="How many children vaccinated?"
                value={additional.numberOfChildrenVaccinated}
                onChange={(value) =>
                  updateAdditionalField("numberOfChildrenVaccinated", value)
                }
                disabled={readOnly}
                ariaLabel="Number of children vaccinated"
                onTouched={() => setVaccinatedCountTouched(true)}
                errorMessage={vaccinatedCountError}
              />
            )}

            {/* CONDITIONAL EXPLANATION */}

            {additional.outbreakResponseImmunizationDone === "no" && (
              <Box
                component="div"
                sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
                  marginTop: "16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px",
                  borderTop: "1px solid",
                  borderColor: "#dce6f0",
                  paddingTop: "16px",
                })}
              >
                <FieldLabel
                  fieldId={explanationId}
                  htmlFor="afp-ori-explanation"
                  sx={{
                    fontSize: AFP_FONT_SIZE.additionalInformationDependentLabel,
                    fontWeight:
                      AFP_FONT_WEIGHT.additionalInformationDependentLabel,
                    lineHeight: "20px",
                    color: "#173b69",
                  }}
                >
                  Please explain why outbreak response immunization was not done
                </FieldLabel>

                <Box
                  component="div"
                  sx={mergeAfpSx(AFP_BOX_SIZING_SX, { minWidth: "0px" })}
                  data-afp-field={explanationId}
                >
                  <TextField
                    id="afp-ori-explanation"
                    value={additional.outbreakResponseExplanation}
                    onChange={(event) =>
                      updateAdditionalField(
                        "outbreakResponseExplanation",
                        event.target.value,
                      )
                    }
                    onBlur={() => setExplanationTouched(true)}
                    disabled={readOnly}
                    fullWidth
                    size="small"
                    error={Boolean(explanationError)}
                    helperText={explanationError || undefined}
                    placeholder="Please Explain"
                    slotProps={{
                      htmlInput: {
                        maxLength: 500,
                      },
                      formHelperText: {
                        sx: {
                          m: 0,
                          mt: 1,
                          fontSize: AFP_FONT_SIZE.additionalInformationError,
                          lineHeight: 1.5,
                          whiteSpace: "nowrap",
                        },
                      },
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        minHeight: 38,
                        borderRadius: "8px",
                        backgroundColor: "#ffffff",
                      },
                      "& input": {
                        py: "8px",
                        fontSize: AFP_FONT_SIZE.textInput,
                        fontWeight: AFP_FONT_WEIGHT.textInput,
                      },
                    }}
                  />
                </Box>
              </Box>
            )}
          </QuestionCard>
        </Box>

        {/* ===============================================
            PENDING INFORMATION NOTICE — UNCHANGED
           =============================================== */}

        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
            marginTop: "20px",
            borderRadius: "8px",
            border: "1px solid",
            borderColor: "#f0c97d",
            backgroundColor: "#fff8e9",
            paddingLeft: "16px",
            paddingRight: "16px",
            paddingTop: "12px",
            paddingBottom: "12px",
            "@media (min-width: 640px)": {
              paddingLeft: "20px",
              paddingRight: "20px",
            },
          })}
        >
          <Box
            component="p"
            sx={mergeAfpSx(AFP_PARAGRAPH_RESET_SX, {
              margin: "0px",
              fontSize: AFP_FONT_SIZE.additionalInformationNotice,
              fontWeight: AFP_FONT_WEIGHT.additionalInformationNotice,
              lineHeight: "20px",
              color: "#8a5811",
            })}
          >
            If the answer to the question no 1 or 2 is Pending, complete
            activities within 7 days of AFP confirmation and share the updated
            form with EPI HQ.
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
// ===== Merged source: ClinicalExaminationSection(3).tsx =====
function ClinicalExaminationSection() {
  return (
    <Box
      component="section"
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_SECTION_CARD_SX)}
    >
      {/* SECTION HEADER */}
      <AFPPlainSectionHeader
        title="Clinical Examination"
        sx={AFP_SECTION_HEADER_SX}
      />

      {/* REFLEXES & MUSCLE STRENGTH */}
      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
          display: "grid",
          gridTemplateColumns: "repeat(1, minmax(0, 1fr))",
          alignItems: "stretch",
          gap: "20px",
          paddingLeft: "20px",
          paddingRight: "20px",
          paddingTop: "20px",
          paddingBottom: "20px",
          "@media (min-width: 640px)": {
            paddingLeft: "28px",
            paddingRight: "28px",
          },
          "@media (min-width: 1280px)": {
            gridTemplateColumns: "minmax(467px,1fr) minmax(0,1.4fr)",
            paddingLeft: "8px",
            paddingRight: "8px",
          },
        })}
      >
        <ReflexesSection />
        <MuscleStrengthSection />
      </Box>
    </Box>
  );
}
// ===== Merged source: ClinicalInformationSection(20261102-054535).tsx =====
type YesNoClinicalField =
  | "paralysisPresent"
  | "paralysisFlaccid"
  | "paralysisSuddenOnset"
  | "paralysisCausedByInjury"
  | "paralysisPresentAtBirth";
interface ClinicalQuestion {
  number: number;
  label: string;
  field: YesNoClinicalField;
}
interface ClinicalYesNoQuestionProps {
  number: number;
  label: string;
  value: YesNo;
  onChange: (value: YesNo) => void;
  disabled?: boolean;
  fieldId: string;
  error?: string;
}
interface ClinicalDateQuestionProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
}
// Question configurations
const leftQuestions: ClinicalQuestion[] = [
  {
    number: 1,
    label: "Is or was paralysis present?",
    field: "paralysisPresent",
  },
  {
    number: 2,
    label: "Is the paralysis flaccid (floppy)?",
    field: "paralysisFlaccid",
  },
  {
    number: 3,
    label: "Did paralysis occur suddenly?",
    field: "paralysisSuddenOnset",
  },
];
const rightQuestions: ClinicalQuestion[] = [
  {
    number: 5,
    label: "Was paralysis caused by injury?",
    field: "paralysisCausedByInjury",
  },
  {
    number: 6,
    label: "Was paralysis present at birth?",
    field: "paralysisPresentAtBirth",
  },
];
// Shared styling
const questionRowClass = {
  display: "grid",
  gap: "12px",
  paddingTop: "16px",
  paddingBottom: "16px",
  "@media (min-width: 640px)": {
    gridTemplateColumns: "minmax(0,1fr) auto",
    alignItems: "flex-start",
  },
};
const questionLabelClass = {
  margin: "0px",
  paddingTop: "4px",
  fontSize: AFP_FONT_SIZE.clinicalQuestion,
  fontWeight: AFP_FONT_WEIGHT.clinicalQuestion,
  lineHeight: "20px",
  color: "#173b69",
};
// Reusable Yes/No question
function ClinicalYesNoQuestion({
  number,
  label,
  value,
  onChange,
  disabled = false,
  fieldId,
  error = "",
}: ClinicalYesNoQuestionProps) {
  return (
    <ValidatedField
      fieldId={fieldId}
      error={error}
      sx={{ borderBottom: "1px solid", borderColor: "#dde7f0" }}
    >
      <Box component="div" sx={mergeAfpSx(AFP_BOX_SIZING_SX, questionRowClass)}>
        <FieldLabel component="p" fieldId={fieldId} sx={questionLabelClass}>
          {number}. {label}
        </FieldLabel>

        <YesNoField
          value={value}
          onChange={onChange}
          disabled={disabled}
          ariaLabel={`${number}. ${label}`}
          error={Boolean(error)}
          errorId={`${fieldId}-error`}
        />
      </Box>
    </ValidatedField>
  );
}
// Date question
function ClinicalDateQuestion({
  value,
  onChange,
  disabled = false,
  error = "",
}: ClinicalDateQuestionProps) {
  return (
    <ValidatedField
      fieldId="clinicalInformation.paralysisOnsetDate"
      error={error}
      sx={{ borderBottom: "1px solid", borderColor: "#dde7f0" }}
    >
      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
          display: "grid",
          gap: "12px",
          paddingTop: "16px",
          paddingBottom: "16px",
          "@media (min-width: 640px)": {
            gridTemplateColumns: "minmax(0,1fr) 190px",
            alignItems: "flex-start",
          },
        })}
      >
        <FieldLabel
          component="p"
          fieldId="clinicalInformation.paralysisOnsetDate"
          sx={{
            margin: "0px",
            paddingTop: "8px",
            fontSize: AFP_FONT_SIZE.clinicalQuestion,
            fontWeight: AFP_FONT_WEIGHT.clinicalQuestion,
            lineHeight: "20px",
            color: "#173b69",
          }}
        >
          4. Date of paralysis onset
        </FieldLabel>

        <DateField
          value={value}
          onChange={onChange}
          disabled={disabled}
          noFuture
          ariaLabel="Date of paralysis onset"
          errorMessage={error}
        />
      </Box>
    </ValidatedField>
  );
}
function ClinicalInformationSection() {
  const { data, updateData, readOnly } = useAFPForm();
  const { errors } = useAFPValidation();
  const clinicalInformation = data.clinicalInformation;
  const screeningStatus = getAFPScreeningStatus(clinicalInformation);
  const onsetGuidance = getAFPOnsetGuidance(
    clinicalInformation.paralysisOnsetDate,
  );
  // Update Yes/No answers and dependent sections
  const updateYesNoField = (field: YesNoClinicalField, value: YesNo) => {
    updateData((previous) => {
      const nextClinicalInformation: AFPClinicalInformation = {
        ...previous.clinicalInformation,
        [field]: value,
      };
      const nextScreeningStatus = getAFPScreeningStatus(
        nextClinicalInformation,
      );
      const isEligible = nextScreeningStatus === "eligible";
      const isNotEligible = nextScreeningStatus === "not_eligible";
      return {
        ...previous,
        clinicalInformation: nextClinicalInformation,
        // Diagnosis is only retained for not-eligible screening
        screeningDiagnosis: isNotEligible ? previous.screeningDiagnosis : "",
        // Reset dependent sections when screening is not eligible
        signsSymptoms: isEligible
          ? previous.signsSymptoms
          : createInitialAFPSignsSymptoms(),
        vaccinationHistory: isEligible
          ? previous.vaccinationHistory
          : createInitialAFPVaccinationHistory(),
        travelHistory: isEligible
          ? previous.travelHistory
          : createInitialAFPTravelHistory(),
        clinicalExamination: isEligible
          ? previous.clinicalExamination
          : createInitialAFPClinicalExamination(),
      };
    });
  };
  // Update paralysis onset date
  const updateOnsetDate = (value: string) => {
    updateData((previous) => {
      const nextClinicalInformation: AFPClinicalInformation = {
        ...previous.clinicalInformation,
        paralysisOnsetDate: value,
      };
      const nextStatus = getAFPScreeningStatus(nextClinicalInformation);
      const onsetAgeDays = getAFPOnsetAgeDays(value);
      // Preserve entered details during incomplete edits. Reset only when a
      // valid onset date establishes that the 180-day window was exceeded.
      const outsideWindow =
        onsetAgeDays !== null && onsetAgeDays > AFP_INVESTIGATION_MAX_DAYS;
      return {
        ...previous,
        clinicalInformation: nextClinicalInformation,
        screeningDiagnosis:
          nextStatus === "not_eligible" ? previous.screeningDiagnosis : "",
        signsSymptoms: outsideWindow
          ? createInitialAFPSignsSymptoms()
          : previous.signsSymptoms,
        vaccinationHistory: outsideWindow
          ? createInitialAFPVaccinationHistory()
          : previous.vaccinationHistory,
        travelHistory: outsideWindow
          ? createInitialAFPTravelHistory()
          : previous.travelHistory,
        clinicalExamination: outsideWindow
          ? createInitialAFPClinicalExamination()
          : previous.clinicalExamination,
      };
    });
  };
  // Update screening diagnosis
  const updateScreeningDiagnosis = (value: string) => {
    updateData((previous) => ({
      ...previous,
      screeningDiagnosis: value,
    }));
  };
  // Render reusable Yes/No questions
  const renderQuestion = ({ number, label, field }: ClinicalQuestion) => (
    <ClinicalYesNoQuestion
      key={field}
      number={number}
      label={label}
      value={clinicalInformation[field]}
      onChange={(value) => updateYesNoField(field, value)}
      disabled={readOnly}
      fieldId={`clinicalInformation.${field}`}
      error={errors[`clinicalInformation.${field}`]}
    />
  );
  return (
    <Box
      component="section"
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_SECTION_CARD_SX)}
    >
      {/* SECTION HEADER */}
      <AFPPlainSectionHeader
        title="Clinical Information"
        sx={AFP_CLINICAL_HEADER_SX}
      />

      {/* CLINICAL QUESTIONS */}
      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
          display: "grid",
          gridTemplateColumns: "repeat(1, minmax(0, 1fr))",
          paddingLeft: "20px",
          paddingRight: "20px",
          paddingBottom: "20px",
          "@media (min-width: 640px)": {
            paddingLeft: "28px",
            paddingRight: "28px",
          },
          "@media (min-width: 1024px)": {
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            columnGap: "40px",
          },
        })}
      >
        {/* LEFT: QUESTIONS 1–3 */}
        <div>{leftQuestions.map(renderQuestion)}</div>

        {/* RIGHT: QUESTIONS 4–6 */}
        <div>
          <ClinicalDateQuestion
            value={clinicalInformation.paralysisOnsetDate}
            onChange={updateOnsetDate}
            disabled={readOnly}
            error={errors["clinicalInformation.paralysisOnsetDate"]}
          />

          {rightQuestions.map(renderQuestion)}
        </div>
      </Box>

      {/* Onset-specific surveillance guidance (does not alter stored data). */}
      {onsetGuidance === "no_investigation" && (
        <Box
          component="div"
          role="status"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_SCREENING_STATUS_PANEL_SX)}
        >
          As this AFP case is reported after 6 months of onset of paralysis, no
          need to investigate the case but local effort should be taken to
          strengthen surveillance with this evidence of surveillance failure.
        </Box>
      )}
      {onsetGuidance === "investigate_without_stool" &&
        screeningStatus === "eligible" && (
          <Box
            component="div"
            role="status"
            sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_SCREENING_STATUS_PANEL_SX)}
          >
            As this AFP case is reported after 3 months of onset, the case
            investigation should be done but no stool collection is indicated
            including contact sample collection.
          </Box>
        )}

      {/* SCREENING DIAGNOSIS */}
      {screeningStatus === "not_eligible" && (
        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
            marginLeft: "20px",
            marginRight: "20px",
            marginBottom: "20px",
            borderRadius: "8px",
            border: "1px solid",
            borderColor: "#f0cf8c",
            backgroundColor: "#fff9ec",
            paddingLeft: "16px",
            paddingRight: "16px",
            paddingTop: "16px",
            paddingBottom: "16px",
            "@media (min-width: 640px)": {
              marginLeft: "28px",
              marginRight: "28px",
              paddingLeft: "20px",
              paddingRight: "20px",
            },
          })}
        >
          <Box
            component="label"
            htmlFor="afp-screening-diagnosis"
            sx={{
              marginBottom: "8px",
              display: "block",
              fontSize: AFP_FONT_SIZE.clinicalDiagnosisLabel,
              fontWeight: AFP_FONT_WEIGHT.clinicalDiagnosisLabel,
              color: "#8a5a13",
            }}
          >
            Bases on your answer the case is not affected with AFP. Specify the
            diagnosis, if known:
          </Box>

          <TextField
            id="afp-screening-diagnosis"
            value={data.screeningDiagnosis}
            onChange={(event) => updateScreeningDiagnosis(event.target.value)}
            disabled={readOnly}
            fullWidth
            size="small"
            placeholder="Enter diagnosis if known"
            slotProps={{
              htmlInput: {
                maxLength: 250,
              },
            }}
            sx={{
              maxWidth: 520,
              "& .MuiOutlinedInput-root": {
                borderRadius: "8px",
                backgroundColor: "#ffffff",
              },
              "& input": {
                fontSize: AFP_FONT_SIZE.clinicalDiagnosisInput,
                fontWeight: AFP_FONT_WEIGHT.clinicalDiagnosisInput,
              },
            }}
          />
        </Box>
      )}
    </Box>
  );
}
// ===== Merged source: MuscleStrengthSection(2).tsx =====
type MuscleSide = "right" | "left";
type MuscleRegion = "upperLimb" | "lowerLimb";
type MuscleRegionFields = {
  upperLimb: AFPUpperLimbMuscleStrength;
  lowerLimb: AFPLowerLimbMuscleStrength;
};
interface MuscleStrengthRowProps {
  label: string;
  value: AFPMuscleStrengthPair;
  // NEW: Validation
  fieldId: string;
  errors: Record<string, string>;
  onChange: (side: MuscleSide, value: MuscleScore) => void;
  disabled?: boolean;
}
interface MuscleStrengthTableProps {
  title: string;
  children: ReactNode;
}
// =========================================================
// EXISTING CONFIGURATION
// =========================================================
const sides = [
  { key: "right", title: "Rt" },
  { key: "left", title: "Lt" },
] as const;
const tableGridClass = {
  display: "grid",
  gridTemplateColumns: "repeat(1, minmax(0, 1fr))",
  "@media (min-width: 640px)": {
    gridTemplateColumns: "minmax(130px,0.75fr) minmax(0,1fr) minmax(0,1fr)",
  },
  "@media (min-width: 1280px)": {
    gridTemplateColumns: "105px minmax(0,1fr) minmax(0,1fr)",
    columnGap: "4px",
  },
};
const mobileSideLabelClass = {
  marginBottom: "4px",
  display: "block",
  fontSize: AFP_FONT_SIZE.muscleMobileColumnLabel,
  fontWeight: AFP_FONT_WEIGHT.muscleMobileColumnLabel,
  textTransform: "uppercase",
  letterSpacing: "0.025em",
  color: "#64748b",
  "@media (min-width: 640px)": { display: "none" },
};
const desktopSideLabelClass = {
  display: "none",
  textAlign: "center",
  fontSize: AFP_FONT_SIZE.muscleDesktopColumnLabel,
  fontWeight: AFP_FONT_WEIGHT.muscleDesktopColumnLabel,
  textTransform: "uppercase",
  letterSpacing: "0.025em",
  color: "#52677e",
  "@media (min-width: 640px)": { display: "block" },
};
// =========================================================
// MUSCLE STRENGTH ROW — MUI v9 VALIDATION
// =========================================================
function MuscleStrengthRow({
  label,
  value,
  fieldId,
  errors,
  onChange,
  disabled = false,
}: MuscleStrengthRowProps) {
  return (
    <Box
      component="div"
      sx={mergeAfpSx(
        AFP_BOX_SIZING_SX,
        mergeAfpSx(tableGridClass, {
          gap: "12px",
          borderTop: "1px solid",
          borderColor: "#e1e9f1",
          paddingLeft: "12px",
          paddingRight: "12px",
          paddingTop: "12px",
          paddingBottom: "12px",
          "@media (min-width: 640px)": {
            alignItems: "flex-start",
            paddingLeft: "16px",
            paddingRight: "16px",
          },
        }),
      )}
    >
      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
          paddingTop: "0px",
          "@media (min-width: 640px)": { paddingTop: "8px" },
        })}
      >
        <FieldLabel
          component="span"
          fieldId={`${fieldId}.right`}
          sx={{
            fontSize: AFP_FONT_SIZE.muscleFieldLabel,
            fontWeight: AFP_FONT_WEIGHT.muscleFieldLabel,
            color: "#334155",
          }}
        >
          {label}
        </FieldLabel>
      </Box>

      {sides.map(({ key, title }) => {
        const inputFieldId = `${fieldId}.${key}`;
        const errorMessage = errors[inputFieldId] ?? "";
        const hasError = Boolean(errorMessage);
        return (
          <FormControl
            key={key}
            component="div"
            fullWidth
            size="small"
            error={hasError}
            data-afp-field={inputFieldId}
            aria-invalid={hasError || undefined}
            sx={(theme) => ({
              minWidth: 0,
              // MUI v9 error border for the existing
              // MuscleStrengthSelect component.
              ...(hasError && {
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: `${theme.palette.error.main} !important`,
                },
                "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline":
                  {
                    borderColor: `${theme.palette.error.main} !important`,
                  },
                "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
                  {
                    borderColor: `${theme.palette.error.main} !important`,
                  },
              }),
            })}
          >
            <Box component="span" sx={mobileSideLabelClass}>
              {title}
            </Box>

            {/* EXISTING SELECT — UNCHANGED */}
            <MuscleStrengthSelect
              value={value[key]}
              onChange={(score) => onChange(key, score)}
              disabled={disabled}
              ariaLabel={`${label} ${key} muscle strength`}
            />

            {/* NEW: MUI ERROR MESSAGE */}
            {hasError && (
              <FormHelperText
                id={`${inputFieldId}-error`}
                role="alert"
                sx={{
                  m: 0,
                  mt: 0.75,
                  fontSize: AFP_FONT_SIZE.muscleValidationMessage,
                  lineHeight: 1.3,
                  whiteSpace: "nowrap",
                }}
              >
                {errorMessage}
              </FormHelperText>
            )}
          </FormControl>
        );
      })}
    </Box>
  );
}
// =========================================================
// MUSCLE STRENGTH TABLE — UNCHANGED
// =========================================================
function MuscleStrengthTable({ title, children }: MuscleStrengthTableProps) {
  return (
    <Box
      component="div"
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
        overflow: "hidden",
        borderRadius: "8px",
        border: "1px solid",
        borderColor: "#d5e1ed",
        backgroundColor: "#ffffff",
      })}
    >
      <Box
        component="div"
        sx={mergeAfpSx(
          AFP_BOX_SIZING_SX,
          mergeAfpSx(tableGridClass, {
            backgroundColor: "#eef5fc",
            paddingLeft: "12px",
            paddingRight: "12px",
            paddingTop: "12px",
            paddingBottom: "12px",
            "@media (min-width: 640px)": {
              alignItems: "center",
              paddingLeft: "16px",
              paddingRight: "16px",
            },
          }),
        )}
      >
        <Box
          component="h4"
          sx={mergeAfpSx(AFP_HEADING_RESET_SX, {
            margin: "0px",
            fontSize: AFP_FONT_SIZE.muscleTableTitle,
            fontWeight: AFP_FONT_WEIGHT.muscleTableTitle,
            color: "#173b69",
          })}
        >
          {title}
        </Box>

        {sides.map(({ key, title: heading }) => (
          <Box component="span" key={key} sx={desktopSideLabelClass}>
            {heading}
          </Box>
        ))}
      </Box>

      {children}
    </Box>
  );
}
// =========================================================
// MUSCLE STRENGTH SECTION
// =========================================================
function MuscleStrengthSection() {
  const { data, updateData, readOnly } = useAFPForm();
  // NEW: Shared Submit Form validation
  const { errors } = useAFPValidation();
  const muscleStrength = data.clinicalExamination.muscleStrength;
  // =======================================================
  // EXISTING UPDATE FUNCTION — UNCHANGED
  // =======================================================
  const updateMuscleStrength = <Region extends MuscleRegion>(
    region: Region,
    field: keyof MuscleRegionFields[Region],
    side: MuscleSide,
    value: MuscleScore,
  ) => {
    updateData((previous) => {
      const examination = previous.clinicalExamination;
      const previousStrength = examination.muscleStrength;
      const previousRegion = previousStrength[region];
      return {
        ...previous,
        clinicalExamination: {
          ...examination,
          muscleStrength: {
            ...previousStrength,
            [region]: {
              ...previousRegion,
              [field]: {
                ...previousRegion[field],
                [side]: value,
              },
            },
          },
        },
      };
    });
  };
  // =======================================================
  // SECTION UI
  // =======================================================
  return (
    <Box
      component="div"
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
        height: "100%",
        minWidth: "0px",
        alignSelf: "stretch",
        borderRadius: "12px",
        border: "1px solid",
        borderColor: "#d9e5f1",
        backgroundColor: "#f8fbff",
        padding: "16px",
        "@media (min-width: 640px)": { padding: "20px" },
      })}
    >
      <Box
        component="h3"
        sx={mergeAfpSx(AFP_HEADING_RESET_SX, AFP_SUBSECTION_TITLE_SX)}
      >
        Muscle Strength
      </Box>

      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_TWO_COLUMN_LAYOUT_SX)}
      >
        {/* UPPER LIMB */}
        <MuscleStrengthTable title="Upper Limb">
          {UPPER_LIMB_MUSCLE_FIELDS.map(({ key, label }) => (
            <MuscleStrengthRow
              key={key}
              label={label}
              value={muscleStrength.upperLimb[key]}
              fieldId={`clinicalExamination.muscleStrength.upperLimb.${key}`}
              errors={errors}
              onChange={(side, score) =>
                updateMuscleStrength("upperLimb", key, side, score)
              }
              disabled={readOnly}
            />
          ))}
        </MuscleStrengthTable>

        {/* LOWER LIMB */}
        <MuscleStrengthTable title="Lower Limb">
          {LOWER_LIMB_MUSCLE_FIELDS.map(({ key, label }) => (
            <MuscleStrengthRow
              key={key}
              label={label}
              value={muscleStrength.lowerLimb[key]}
              fieldId={`clinicalExamination.muscleStrength.lowerLimb.${key}`}
              errors={errors}
              onChange={(side, score) =>
                updateMuscleStrength("lowerLimb", key, side, score)
              }
              disabled={readOnly}
            />
          ))}
        </MuscleStrengthTable>
      </Box>
    </Box>
  );
}
// ===== Merged source: PreviousHealthcareContactsSection(2).tsx =====
interface PreviousHealthcareContactsSectionProps {
  suspectedDiagnosisOptions?: AFPSuspectedDiagnosisOption[];
}
type ContactTextField = "providerName" | "address" | "actionTakenPlanned";
type EditableContactField =
  | ContactTextField
  | "dateCaseVisited"
  | "alreadyInNetwork"
  | "reportedCase";
interface CompactTextFieldProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  maxLength?: number;
  multiline?: boolean;
  minRows?: number;
  disabled?: boolean;
  error?: boolean;
  errorId?: string;
}
interface ContactBlockProps {
  contact: AFPHealthcareContact;
  index: number;
  canRemove: boolean;
  onRemove: () => void;
  onTextChange: (field: ContactTextField, value: string) => void;
  onDateChange: (value: string) => void;
  onNetworkChange: (value: YesNoUnknown) => void;
  onReportChange: (value: YesNo) => void;
  errors: AFPValidationErrors;
  disabled?: boolean;
  compactLayout?: boolean;
}
interface SelectOption {
  value: string;
  label: string;
}
interface OptionsSelectProps {
  value: string | null;
  options: readonly SelectOption[];
  onChange: (event: SelectChangeEvent<string>) => void;
  placeholder: string;
  placeholderSx: SxProps<Theme>;
  ariaLabel: string;
  disabled: boolean;
  wrapMenuItems?: boolean;
  error?: boolean;
  errorId?: string;
}
// =========================================================
// SHARED STYLING
// =========================================================
const contactLabelClass = {
  marginBottom: "6px",
  display: "block",
  fontSize: AFP_FONT_SIZE.contactFieldLabel,
  fontWeight: AFP_FONT_WEIGHT.contactFieldLabel,
  color: "#173b69",
};
const sideLabelClass = {
  marginBottom: "6px",
  display: "block",
  fontSize: AFP_FONT_SIZE.contactSideLabel,
  fontWeight: AFP_FONT_WEIGHT.contactSideLabel,
  color: "#617996",
};
const selectSx = {
  minHeight: 40,
  borderRadius: "7px",
  backgroundColor: "#ffffff",
  fontSize: AFP_FONT_SIZE.standardDropdown,
  fontWeight: AFP_FONT_WEIGHT.standardDropdown,
};
const errorSpacing = {
  "& .MuiFormHelperText-root": { marginTop: "8px !important" },
};
// =========================================================
// TEXT QUESTIONS
// =========================================================
const textQuestions = [
  {
    field: "providerName",
    label: "1. Name of Hospital/ Doctor/ Health care provider",
    placeholder: "Enter name",
    ariaSuffix: "provider name",
    maxLength: 250,
  },
  {
    field: "address",
    label: "2. Address",
    placeholder: "Enter address",
    ariaSuffix: "address",
    maxLength: 500,
  },
  {
    field: "actionTakenPlanned",
    label: "6. Action taken / planned",
    placeholder: "Enter action taken or planned",
    ariaSuffix: "action taken or planned",
    maxLength: 500,
  },
] as const satisfies readonly {
  field: ContactTextField;
  label: string;
  placeholder: string;
  ariaSuffix: string;
  maxLength: number;
}[];
// =========================================================
// COMPACT TEXT FIELD
// Native MUI error property added.
// =========================================================
function CompactTextField({
  id,
  value,
  onChange,
  placeholder,
  ariaLabel,
  maxLength = 250,
  multiline = false,
  minRows,
  disabled = false,
  error = false,
  errorId,
}: CompactTextFieldProps) {
  return (
    <TextField
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      disabled={disabled}
      error={error}
      fullWidth
      size="small"
      multiline={multiline}
      minRows={minRows}
      slotProps={{
        htmlInput: {
          maxLength,
          "aria-describedby": error ? errorId : undefined,
        },
      }}
      sx={{
        "& .MuiOutlinedInput-root": {
          minHeight: multiline ? undefined : 40,
          borderRadius: "8px",
          backgroundColor: "#ffffff",
        },
        "& input": {
          fontSize: AFP_FONT_SIZE.textInput,
          fontWeight: AFP_FONT_WEIGHT.textInput,
        },
        "& textarea": {
          fontSize: AFP_FONT_SIZE.textInput,
          fontWeight: AFP_FONT_WEIGHT.textInput,
          lineHeight: 1.5,
        },
      }}
    />
  );
}
// =========================================================
// OPTIONS SELECT
// MUI FormControl error support added.
// =========================================================
function OptionsSelect({
  value,
  options,
  onChange,
  placeholder,
  placeholderSx,
  ariaLabel,
  disabled,
  wrapMenuItems = false,
  error = false,
  errorId,
}: OptionsSelectProps) {
  return (
    <FormControl fullWidth size="small" disabled={disabled} error={error}>
      <Select<string>
        value={value ?? ""}
        onChange={onChange}
        displayEmpty
        aria-label={ariaLabel}
        aria-invalid={error || undefined}
        aria-describedby={error ? errorId : undefined}
        renderValue={(selected) =>
          !selected ? (
            <Box component="span" sx={placeholderSx}>
              {placeholder}
            </Box>
          ) : (
            (options.find((option) => option.value === selected)?.label ??
            selected)
          )
        }
        sx={selectSx}
        MenuProps={{
          slotProps: {
            paper: {
              sx: {
                ...(wrapMenuItems ? { maxWidth: 420 } : {}),
                "& .MuiMenuItem-root": {
                  ...(wrapMenuItems ? { whiteSpace: "normal" } : {}),
                  fontSize: AFP_FONT_SIZE.contactDropdownOption,
                  fontWeight: AFP_FONT_WEIGHT.contactDropdownOption,
                },
              },
            },
          },
        }}
      >
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
// =========================================================
// STABLE CONTACT VALIDATION ID
// =========================================================
const contactFieldId = (contactId: string, field: string) =>
  `previousHealthcareContacts.contacts.${contactId}.${field}`;
// =========================================================
// REUSABLE CONTACT TEXT QUESTION
// =========================================================
function ContactTextQuestion({
  question,
  contact,
  contactNumber,
  onTextChange,
  disabled,
  errors,
}: {
  question: (typeof textQuestions)[number];
  contact: AFPHealthcareContact;
  contactNumber: number;
  onTextChange: ContactBlockProps["onTextChange"];
  disabled: boolean;
  errors: AFPValidationErrors;
}) {
  const fieldId = contactFieldId(contact.id, question.field);
  const error = errors[fieldId] ?? "";
  return (
    <ValidatedField fieldId={fieldId} error={error} sx={errorSpacing}>
      <FieldLabel fieldId={fieldId} sx={contactLabelClass}>
        {question.label}
      </FieldLabel>

      <CompactTextField
        value={contact[question.field]}
        onChange={(value) => onTextChange(question.field, value)}
        placeholder={question.placeholder}
        ariaLabel={`Contact ${contactNumber} ${question.ariaSuffix}`}
        maxLength={question.maxLength}
        disabled={disabled}
        error={Boolean(error)}
        errorId={`${fieldId}-error`}
      />
    </ValidatedField>
  );
}
// =========================================================
// INDIVIDUAL HEALTHCARE CONTACT
// =========================================================
function ContactBlock({
  contact,
  index,
  canRemove,
  onRemove,
  onTextChange,
  onDateChange,
  onNetworkChange,
  onReportChange,
  errors,
  disabled = false,
  compactLayout = false,
}: ContactBlockProps) {
  const contactNumber = index + 1;
  const dateId = contactFieldId(contact.id, "dateCaseVisited");
  const networkId = contactFieldId(contact.id, "alreadyInNetwork");
  const reportId = contactFieldId(contact.id, "reportedCase");
  const dateError = errors[dateId] ?? "";
  const networkError = errors[networkId] ?? "";
  const reportError = errors[reportId] ?? "";
  return (
    <Box
      component="div"
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
        width: "100%",
        minWidth: "0px",
        borderRadius: "12px",
        border: "1px solid",
        borderColor: "#d8e5f2",
        backgroundColor: "#f8fbff",
        padding: "16px",
        "@media (min-width: 640px)": { padding: "20px" },
      })}
    >
      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
          marginBottom: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        })}
      >
        <Box
          component="h4"
          sx={mergeAfpSx(AFP_HEADING_RESET_SX, {
            margin: "0px",
            fontSize: AFP_FONT_SIZE.contactCardHeading,
            fontWeight: AFP_FONT_WEIGHT.contactCardHeading,
            color: "#173b69",
          })}
        >
          Contact {contactNumber}
        </Box>

        {canRemove && (
          <Button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            startIcon={<DeleteOutlinedIcon />}
            size="small"
            sx={{
              color: "#b42318",
              fontSize: AFP_FONT_SIZE.contactRemoveButton,
              textTransform: "none",
              "&:hover": {
                backgroundColor: "#fff1f0",
              },
            }}
          >
            Remove
          </Button>
        )}
      </Box>

      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
          "& > :not([hidden]) ~ :not([hidden])": { marginTop: "16px" },
        })}
      >
        {/* QUESTIONS 1 & 2 */}

        {textQuestions.slice(0, 2).map((question) => (
          <ContactTextQuestion
            key={question.field}
            question={question}
            contact={contact}
            contactNumber={contactNumber}
            onTextChange={onTextChange}
            disabled={disabled}
            errors={errors}
          />
        ))}

        {/* QUESTIONS 3, 4 & 5 */}

        <Box
          component="div"
          sx={mergeAfpSx(
            AFP_BOX_SIZING_SX,
            mergeAfpSx(
              {
                display: "grid",
                gap: "16px",
                "@media (min-width: 768px)": {
                  gridTemplateColumns: "170px minmax(0,240px) minmax(0,240px)",
                  alignItems: "flex-start",
                },
              },
              compactLayout
                ? {
                    "@media (min-width: 1024px)": {
                      gridTemplateColumns: "repeat(1, minmax(0, 1fr))",
                    },
                    "@media (min-width: 1536px)": {
                      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                    },
                  }
                : {},
            ),
          )}
        >
          {/* QUESTION 3 — DATE */}

          <ValidatedField
            fieldId={dateId}
            error={dateError}
            // showMessage={false}
            sx={mergeAfpSx({ minWidth: "0px" }, errorSpacing)}
          >
            <FieldLabel fieldId={dateId} sx={contactLabelClass}>
              3. Dates case visited
            </FieldLabel>

            <DateField
              value={contact.dateCaseVisited}
              onChange={onDateChange}
              disabled={disabled}
              noFuture
              ariaLabel={`Contact ${contactNumber} date case visited`}
              errorMessage={dateError}
            />
          </ValidatedField>

          {/* QUESTION 4 — NETWORK */}

          <ValidatedField
            fieldId={networkId}
            error={networkError}
            sx={mergeAfpSx({ minWidth: "0px" }, errorSpacing)}
          >
            <FieldLabel fieldId={networkId} sx={contactLabelClass}>
              4. Already in network?
            </FieldLabel>

            <YesNoUnknownField
              value={contact.alreadyInNetwork}
              onChange={onNetworkChange}
              disabled={disabled}
              ariaLabel={`Contact ${contactNumber} already in network`}
              error={Boolean(networkError)}
              errorId={`${networkId}-error`}
            />
          </ValidatedField>

          {/* QUESTION 5 — REPORTED CASE */}

          <ValidatedField
            fieldId={reportId}
            error={reportError}
            sx={mergeAfpSx({ minWidth: "0px" }, errorSpacing)}
          >
            <FieldLabel fieldId={reportId} sx={contactLabelClass}>
              5. Did they / person report the case?
            </FieldLabel>

            <YesNoField
              value={contact.reportedCase}
              onChange={onReportChange}
              disabled={disabled}
              ariaLabel={`Contact ${contactNumber} reported the case`}
              error={Boolean(reportError)}
              errorId={`${reportId}-error`}
            />
          </ValidatedField>
        </Box>

        {/* QUESTION 6 */}

        <ContactTextQuestion
          question={textQuestions[2]}
          contact={contact}
          contactNumber={contactNumber}
          onTextChange={onTextChange}
          disabled={disabled}
          errors={errors}
        />
      </Box>
    </Box>
  );
}
// =========================================================
// PREVIOUS HEALTHCARE CONTACTS SECTION
// =========================================================
function PreviousHealthcareContactsSection({
  suspectedDiagnosisOptions = [],
}: PreviousHealthcareContactsSectionProps) {
  const { data, updateData, readOnly } = useAFPForm();
  const { errors } = useAFPValidation();
  const history = data.previousHealthcareContacts;
  // Keep "Other" available even when the choices are supplied by another service.
  const diagnosisOptions = suspectedDiagnosisOptions.some(
    (option) => option.value === "Other",
  )
    ? suspectedDiagnosisOptions
    : [...suspectedDiagnosisOptions, { value: "Other", label: "Other" }];
  // A previously saved free-text diagnosis is represented as "Other" in the
  // dropdown, while its actual disease name remains in suspectedDiagnosis.
  const isOtherDiagnosis =
    history.suspectedDiagnosis === "Other" ||
    (history.suspectedDiagnosis.trim().length > 0 &&
      !diagnosisOptions.some(
        (option) => option.value === history.suspectedDiagnosis,
      ));
  // =======================================================
  // EXISTING UPDATE FUNCTIONS — UNCHANGED
  // =======================================================
  const updateHistory = (
    updater: (
      previous: AFPPreviousHealthcareContacts,
    ) => AFPPreviousHealthcareContacts,
  ) => {
    updateData((previous) => ({
      ...previous,
      previousHealthcareContacts: updater(previous.previousHealthcareContacts),
    }));
  };
  // Update contact by ID
  const updateContact = (
    id: string,
    updater: (contact: AFPHealthcareContact) => AFPHealthcareContact,
  ) => {
    updateHistory((previous) => ({
      ...previous,
      contacts: previous.contacts.map((contact) =>
        contact.id === id ? updater(contact) : contact,
      ),
    }));
  };
  // Shared contact field updater
  const updateContactField = <K extends EditableContactField>(
    id: string,
    field: K,
    value: AFPHealthcareContact[K],
  ) => {
    updateContact(id, (contact) => ({
      ...contact,
      [field]: value,
    }));
  };
  // Add contact
  const addContact = () => {
    updateHistory((previous) => ({
      ...previous,
      contacts: [...previous.contacts, createInitialAFPHealthcareContact()],
    }));
  };
  // Remove contact
  const removeContact = (id: string) => {
    updateHistory((previous) => {
      if (previous.contacts.length <= 1) {
        return previous;
      }
      return {
        ...previous,
        contacts: previous.contacts.filter((contact) => contact.id !== id),
      };
    });
  };
  // First contact category
  const updateFirstContactCategory = (value: AFPFirstContactCategory) => {
    updateHistory((previous) => ({
      ...previous,
      firstContactCategory: value,
      firstContactCategoryOther:
        value === "Other" ? previous.firstContactCategoryOther : "",
    }));
  };
  const handleCategoryChange = (event: SelectChangeEvent<string>) => {
    const option = FIRST_CONTACT_CATEGORY_OPTIONS.find(
      (item) => item.value === event.target.value,
    );
    if (option) {
      updateFirstContactCategory(option.value);
    }
  };
  // Suspected diagnosis
  const handleDiagnosisChange = (event: SelectChangeEvent<string>) => {
    const option = diagnosisOptions.find(
      (item) => item.value === event.target.value,
    );
    if (!option) return;
    updateHistory((previous) => ({
      ...previous,
      suspectedDiagnosis: option.value,
    }));
  };
  // =======================================================
  // VALIDATION FIELD IDS
  // =======================================================
  const categoryId = "previousHealthcareContacts.firstContactCategory";
  const categoryOtherId =
    "previousHealthcareContacts.firstContactCategoryOther";
  const commentsId = "previousHealthcareContacts.additionalComments";
  const diagnosisId = "previousHealthcareContacts.suspectedDiagnosis";
  // UI-only validation path: the API continues to send suspectedDiagnosis.
  const diagnosisOtherId = "previousHealthcareContacts.suspectedDiagnosisOther";
  // =======================================================
  // UI — ORIGINAL LAYOUT PRESERVED
  // =======================================================
  return (
    <Box
      component="section"
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_SECTION_CARD_SX)}
    >
      {/* SECTION HEADER */}

      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_SECTION_HEADER_SX)}
      >
        <Box
          component="h2"
          sx={mergeAfpSx(AFP_HEADING_RESET_SX, {
            margin: "0px",
            fontSize: AFP_FONT_SIZE.sectionHeading,
            fontWeight: AFP_FONT_WEIGHT.sectionHeading,
            textTransform: "uppercase",
            lineHeight: "24px",
            color: "#173b69",
          })}
        >
          History of Previous Contacts with Health Care Providers After Date of
          Paralysis Onset
          <Typography
            sx={{
              fontSize: AFP_FONT_SIZE.contactFieldLabel,
              fontStyle: "italic",
              color: "#617996",
            }}
          >
            Start from most recent contracts and proceed accordingly.
          </Typography>
        </Box>
      </Box>

      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
          paddingLeft: "0px",
          paddingRight: "0px",
        })}
      >
        {/* CONTACTS CONTAINER */}

        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
            marginLeft: "0px",
            marginRight: "0px",
            width: "100%",
            overflow: "hidden",
            border: "1px solid",
            borderColor: "#d8e5f2",
            backgroundColor: "#ffffff",
          })}
        >
          <Box
            component="div"
            sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              borderBottom: "1px solid",
              borderColor: "#d8e5f2",
              backgroundColor: "#f8fbff",
              paddingLeft: "16px",
              paddingRight: "16px",
              paddingTop: "12px",
              paddingBottom: "12px",
              "@media (min-width: 640px)": {
                flexDirection: "row",
                alignItems: "center",
              },
            })}
          >
            <Box
              component="h3"
              sx={mergeAfpSx(AFP_HEADING_RESET_SX, {
                margin: "0px",
                fontSize: AFP_FONT_SIZE.panelHeading,
                fontWeight: AFP_FONT_WEIGHT.panelHeading,
                color: "#2563b8",
              })}
            >
              CONTACTS
            </Box>

            <Button
              type="button"
              variant="contained"
              onClick={addContact}
              disabled={readOnly}
              sx={{
                width: "fit-content",
                borderRadius: "9px",
                backgroundColor: "#2864d7",
                px: 2.5,
                py: 0.9,
                fontSize: AFP_FONT_SIZE.contactAddButton,
                fontWeight: AFP_FONT_WEIGHT.contactAddButton,
                textTransform: "none",
                boxShadow: "none",
                "&:hover": {
                  backgroundColor: "#1f56bf",
                  boxShadow: "none",
                },
              }}
            >
              + Add more contacts
            </Button>
          </Box>

          {/* CONTACT LIST — RESPONSIVE GRID */}

          <Box
            component="div"
            sx={mergeAfpSx(
              AFP_BOX_SIZING_SX,
              history.contacts.length > 1
                ? {
                    display: "grid",
                    gridTemplateColumns: "repeat(1, minmax(0, 1fr))",
                    alignItems: "flex-start",
                    gap: "16px",
                    padding: "12px",
                    "@media (min-width: 640px)": { padding: "16px" },
                    "@media (min-width: 1024px)": {
                      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                    },
                  }
                : {
                    "& > :not([hidden]) ~ :not([hidden])": {
                      marginTop: "16px",
                    },
                    padding: "12px",
                    "@media (min-width: 640px)": { padding: "16px" },
                  },
            )}
          >
            {history.contacts.map((contact, index) => (
              <ContactBlock
                key={contact.id}
                contact={contact}
                index={index}
                canRemove={history.contacts.length > 1}
                onRemove={() => removeContact(contact.id)}
                onTextChange={(field, value) =>
                  updateContactField(contact.id, field, value)
                }
                onDateChange={(value) =>
                  updateContactField(contact.id, "dateCaseVisited", value)
                }
                onNetworkChange={(value) =>
                  updateContactField(contact.id, "alreadyInNetwork", value)
                }
                onReportChange={(value) =>
                  updateContactField(contact.id, "reportedCase", value)
                }
                disabled={readOnly}
                compactLayout={history.contacts.length > 1}
                errors={errors}
              />
            ))}
          </Box>
        </Box>

        {/* ===================================================
    BOTTOM FIELDS
   =================================================== */}

        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
            margin: "20px",
            display: "grid",
            gap: "20px",
            "@media (min-width: 1024px)": {
              gridTemplateColumns: "minmax(220px,0.75fr) minmax(320px,1.5fr)",
            },
          })}
        >
          {/* LEFT COLUMN: FIRST CONTACT CATEGORY & SUSPECTED DIAGNOSIS */}
          <Box
            component="div"
            sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
              "& > :not([hidden]) ~ :not([hidden])": { marginTop: "20px" },
            })}
          >
            {/* FIRST CONTACT CATEGORY */}
            <div>
              <ValidatedField
                fieldId={categoryId}
                error={errors[categoryId]}
                sx={errorSpacing}
              >
                <FieldLabel
                  fieldId={categoryId}
                  sx={{
                    marginBottom: "6px",
                    display: "block",
                    fontSize: AFP_FONT_SIZE.contactCategoryLabel,
                    fontWeight: AFP_FONT_WEIGHT.contactCategoryLabel,
                    color: "#355b88",
                  }}
                >
                  Category of the first contact:
                </FieldLabel>

                <OptionsSelect
                  value={history.firstContactCategory ?? ""}
                  options={FIRST_CONTACT_CATEGORY_OPTIONS}
                  onChange={handleCategoryChange}
                  placeholder="List of the Contacts"
                  placeholderSx={{ color: "#64748b" }}
                  ariaLabel="Category of the first contact"
                  disabled={readOnly}
                  error={Boolean(errors[categoryId])}
                  errorId={`${categoryId}-error`}
                />
              </ValidatedField>

              {/* OTHER CATEGORY */}
              {history.firstContactCategory === "Other" && (
                <ValidatedField
                  fieldId={categoryOtherId}
                  error={errors[categoryOtherId]}
                  sx={mergeAfpSx({ marginTop: "12px" }, errorSpacing)}
                >
                  <CompactTextField
                    value={history.firstContactCategoryOther}
                    onChange={(value) =>
                      updateHistory((previous) => ({
                        ...previous,
                        firstContactCategoryOther: value,
                      }))
                    }
                    placeholder="Specify other"
                    ariaLabel="Specify other first contact category"
                    maxLength={150}
                    disabled={readOnly}
                    error={Boolean(errors[categoryOtherId])}
                    errorId={`${categoryOtherId}-error`}
                  />
                </ValidatedField>
              )}
            </div>

            {/* SUSPECTED DIAGNOSIS */}
            <ValidatedField
              fieldId={diagnosisId}
              error={errors[diagnosisId]}
              sx={errorSpacing}
            >
              <FieldLabel fieldId={diagnosisId} sx={sideLabelClass} required>
                Suspected diagnosis
              </FieldLabel>

              <OptionsSelect
                value={isOtherDiagnosis ? "Other" : history.suspectedDiagnosis}
                options={diagnosisOptions}
                onChange={handleDiagnosisChange}
                placeholder="Select from the list of Disease"
                placeholderSx={{ color: "#475569" }}
                ariaLabel="Suspected diagnosis"
                disabled={readOnly}
                wrapMenuItems
                error={Boolean(errors[diagnosisId])}
                errorId={`${diagnosisId}-error`}
              />
            </ValidatedField>

            {/* OTHER SUSPECTED DIAGNOSIS — rendered only when Other is selected */}
            {isOtherDiagnosis && (
              <ValidatedField
                fieldId={diagnosisOtherId}
                error={errors[diagnosisOtherId]}
                sx={mergeAfpSx({ marginTop: "12px" }, errorSpacing)}
              >
                <FieldLabel
                  fieldId={diagnosisOtherId}
                  sx={sideLabelClass}
                  required
                >
                  Specify other disease
                </FieldLabel>
                <CompactTextField
                  value={
                    history.suspectedDiagnosis === "Other"
                      ? ""
                      : history.suspectedDiagnosis
                  }
                  onChange={(value) =>
                    updateHistory((previous) => ({
                      ...previous,
                      suspectedDiagnosis: value.trim() ? value : "Other",
                    }))
                  }
                  placeholder="Enter other suspected disease"
                  ariaLabel="Specify other suspected disease"
                  maxLength={250}
                  disabled={readOnly}
                  error={Boolean(errors[diagnosisOtherId])}
                  errorId={`${diagnosisOtherId}-error`}
                />
              </ValidatedField>
            )}
          </Box>

          {/* RIGHT COLUMN: ADDITIONAL COMMENTS */}
          <ValidatedField
            fieldId={commentsId}
            error={errors[commentsId]}
            sx={errorSpacing}
          >
            <FieldLabel fieldId={commentsId} sx={sideLabelClass}>
              Additional comments
            </FieldLabel>

            <CompactTextField
              value={history.additionalComments}
              onChange={(value) =>
                updateHistory((previous) => ({
                  ...previous,
                  additionalComments: value,
                }))
              }
              placeholder="Enter comments"
              ariaLabel="Additional comments"
              maxLength={1000}
              multiline
              minRows={3}
              disabled={readOnly}
              error={Boolean(errors[commentsId])}
              errorId={`${commentsId}-error`}
            />
          </ValidatedField>
        </Box>
      </Box>
    </Box>
  );
}
// ===== Merged source: ReflexesSection(3).tsx =====
type ReflexScoreField = keyof AFPReflexScores;
type PlantarField = "rightPlantarReflex" | "leftPlantarReflex";
// Switch between MUI and SVG renderers.
// Existing behavior preserved.
const DIAGRAM_RENDERER: "mui" | "svg" = "mui";
type ReflexFieldProps = {
  label: string;
  ariaLabel?: string;
  disabled?: boolean;
  connectedMobile?: boolean;
  placement?: {
    side: "left" | "right";
    top: number;
    anchorX: number;
    connectorGap: number;
  };
  // NEW: Validation
  fieldId: string;
  errorMessage?: string;
} & (
  | {
      type: "score";
      value: ReflexScoreCode;
      onChange: (value: ReflexScoreCode) => void;
    }
  | {
      type: "plantar";
      value: PlantarReflexValue;
      onChange: (value: PlantarReflexValue) => void;
    }
);
// =========================================================
// REFLEX CONFIGURATION — UNCHANGED
// =========================================================
const reflexQuestions = [
  {
    label: "Biceps",
    anchor: "biceps",
    rightField: "rightBiceps",
    leftField: "leftBiceps",
  },
  {
    label: "Brachioradialis",
    anchor: "brachioradialis",
    rightField: "rightBrachioradialis",
    leftField: "leftBrachioradialis",
  },
  {
    label: "Triceps",
    anchor: "triceps",
    rightField: "rightTriceps",
    leftField: "leftTriceps",
  },
  {
    label: "Patellar",
    anchor: "patellar",
    rightField: "rightPatellar",
    leftField: "leftPatellar",
  },
  {
    label: "Achilles",
    anchor: "achilles",
    rightField: "rightAchilles",
    leftField: "leftAchilles",
  },
] as const satisfies ReadonlyArray<{
  label: string;
  anchor: keyof typeof REFLEX_ANCHORS;
  rightField: ReflexScoreField;
  leftField: ReflexScoreField;
}>;
const sides_Reflexes = [
  {
    heading: "RT",
    scoreKey: "rightField",
    plantarKey: "rightPlantarReflex",
    position: "left",
  },
  {
    heading: "LT",
    scoreKey: "leftField",
    plantarKey: "leftPlantarReflex",
    position: "right",
  },
] as const;
const attachedLabelClass = {
  marginBottom: "0px",
  display: "block",
  whiteSpace: "nowrap",
  paddingLeft: "4px",
  paddingRight: "4px",
  paddingTop: "0px",
  paddingBottom: "0px",
  textAlign: "center",
  fontSize: AFP_FONT_SIZE.reflexDiagramLabel,
  fontWeight: AFP_FONT_WEIGHT.reflexDiagramLabel,
  lineHeight: "11px",
  color: "#173b69",
};
const mobileLabelClass = {
  fontSize: AFP_FONT_SIZE.reflexMobileFieldLabel,
  fontWeight: AFP_FONT_WEIGHT.reflexMobileFieldLabel,
  color: "#173b69",
};
function getDropdownTop(dropdownY: number): number {
  const diagramScale =
    REFLEX_DIAGRAM_LAYOUT.width / REFLEX_DIAGRAM_LAYOUT.viewBoxWidth;
  return (
    REFLEX_DIAGRAM_LAYOUT.diagramTop +
    dropdownY * diagramScale -
    REFLEX_DIAGRAM_LAYOUT.controlCenterOffset
  );
}
// =========================================================
// REFLEX FIELD — WITH VALIDATION
// =========================================================
function ReflexField(props: ReflexFieldProps) {
  const {
    label,
    ariaLabel = label,
    disabled = false,
    placement,
    fieldId,
    errorMessage = "",
    connectedMobile = false,
  } = props;
  const wrapperClass: SxProps<Theme> = placement
    ? { position: "absolute", zIndex: 10 }
    : connectedMobile
      ? { minWidth: "0px" }
      : {
          display: "grid",
          gap: "8px",
          "@media (min-width: 640px)": {
            gridTemplateColumns: "150px minmax(0,1fr)",
            alignItems: "center",
          },
        };
  // Keep labels above the controls, outside their measured height.
  // This makes each compact select center exactly on its SVG connector.
  const labelClass = placement
    ? mergeAfpSx(attachedLabelClass, {
        position: "absolute",
        bottom: "100%",
        left: "0px",
        right: "0px",
      })
    : connectedMobile
      ? mergeAfpSx(mobileLabelClass, {
          marginBottom: "4px",
          display: "block",
          textAlign: "center",
          lineHeight: "16px",
          overflowWrap: "anywhere",
        })
      : mobileLabelClass;
  // Desktop and mobile instances share the validation field ID,
  // but have distinct helper-text IDs for accessibility.
  const errorId = `${fieldId}-${placement ? "desktop" : "mobile"}-error`;
  // Anchor each desktop dropdown beside its OWN reflex site, rather than
  // keeping every control in a fixed outer column. The SVG connector uses
  // this same gap, so it ends at the dropdown's inner edge.
  const horizontalOffset = placement
    ? (REFLEX_BODY_GEOMETRY.centerX - placement.anchorX) *
        (REFLEX_DIAGRAM_LAYOUT.width / REFLEX_DIAGRAM_LAYOUT.viewBoxWidth) +
      placement.connectorGap +
      REFLEX_DIAGRAM_LAYOUT.controlWidth
    : 0;
  return (
    <Box
      component="div"
      data-afp-field={fieldId}
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, wrapperClass)}
      style={
        placement
          ? {
              top: placement.top,
              width: REFLEX_DIAGRAM_LAYOUT.controlWidth,
              ...(placement.side === "left"
                ? { left: `max(0px, calc(50% - ${horizontalOffset}px))` }
                : { right: `max(0px, calc(50% - ${horizontalOffset}px))` }),
            }
          : undefined
      }
    >
      {/* Reflex Muscle label showing */}
      <FieldLabel fieldId={fieldId} sx={labelClass}>
        {label}
      </FieldLabel>

      {props.type === "score" ? (
        <ReflexSelect
          type="score"
          value={props.value}
          onChange={props.onChange}
          disabled={disabled}
          ariaLabel={ariaLabel}
          errorMessage={errorMessage}
          errorId={errorId}
          connectedMobile={connectedMobile}
        />
      ) : (
        <ReflexSelect
          type="plantar"
          value={props.value}
          onChange={props.onChange}
          disabled={disabled}
          ariaLabel={ariaLabel}
          errorMessage={errorMessage}
          errorId={errorId}
          connectedMobile={connectedMobile}
        />
      )}
    </Box>
  );
}
// =========================================================
// REFLEXES SECTION
// =========================================================
function ReflexesSection() {
  const { data, updateData, readOnly } = useAFPForm();
  // NEW: Shared submission validation.
  const { errors } = useAFPValidation();
  const reflexes = data.clinicalExamination.reflexes;
  const updateScore = (field: ReflexScoreField, value: ReflexScoreCode) => {
    updateData((previous) => ({
      ...previous,
      clinicalExamination: {
        ...previous.clinicalExamination,
        reflexes: {
          ...previous.clinicalExamination.reflexes,
          scores: {
            ...previous.clinicalExamination.reflexes.scores,
            [field]: value,
          },
        },
      },
    }));
  };
  const updatePlantarReflex = (
    side: PlantarField,
    value: PlantarReflexValue,
  ) => {
    updateData((previous) => ({
      ...previous,
      clinicalExamination: {
        ...previous.clinicalExamination,
        reflexes: {
          ...previous.clinicalExamination.reflexes,
          [side]: value,
        },
      },
    }));
  };
  return (
    <Box
      component="div"
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
        minWidth: "0px",
        borderRadius: "12px",
        border: "1px solid",
        borderColor: "#d9e5f1",
        backgroundColor: "#f8fbff",
        padding: "8px",
        "@media (min-width: 640px)": { padding: "8px" },
      })}
    >
      <Box
        component="h3"
        sx={mergeAfpSx(AFP_HEADING_RESET_SX, AFP_SUBSECTION_TITLE_SX)}
      >
        Reflexes
      </Box>

      {/* DESKTOP / TABLET ANATOMICAL LAYOUT */}
      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
          position: "relative",
          marginLeft: "auto",
          marginRight: "auto",
          display: "none",
          width: "100%",
          "@media (min-width: 768px)": { display: "block" },
        })}
        style={{
          maxWidth: REFLEX_DIAGRAM_LAYOUT.maxStageWidth,
          height: REFLEX_DIAGRAM_LAYOUT.stageHeight,
        }}
      >
        <Box
          component="span"
          sx={{
            position: "absolute",
            left: "0px",
            top: "0px",
            zIndex: 20,
            borderRadius: "6px",
            backgroundColor: "#eaf3ff",
            paddingLeft: "8px",
            paddingRight: "8px",
            paddingTop: "4px",
            paddingBottom: "4px",
            fontSize: AFP_FONT_SIZE.reflexPanelSideBadge,
            fontWeight: AFP_FONT_WEIGHT.reflexPanelSideBadge,
            color: "#1752a0",
          }}
        >
          RT
        </Box>

        <Box
          component="span"
          sx={{
            position: "absolute",
            right: "0px",
            top: "0px",
            zIndex: 20,
            borderRadius: "6px",
            backgroundColor: "#eaf3ff",
            paddingLeft: "8px",
            paddingRight: "8px",
            paddingTop: "4px",
            paddingBottom: "4px",
            fontSize: AFP_FONT_SIZE.reflexPanelSideBadge,
            fontWeight: AFP_FONT_WEIGHT.reflexPanelSideBadge,
            color: "#1752a0",
          }}
        >
          LT
        </Box>

        {/* CENTERED INFANT BODY */}
        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
            pointerEvents: "none",
            position: "absolute",
            left: "50%",
            zIndex: 0,
            transform: "translateX(-50%)",
          })}
          style={{
            top: REFLEX_DIAGRAM_LAYOUT.diagramTop,
            width: REFLEX_DIAGRAM_LAYOUT.width,
            height: REFLEX_DIAGRAM_LAYOUT.height,
          }}
        >
          <ReflexBodyDiagram
            sx={{ height: "100%", width: "100%" }}
            renderer={DIAGRAM_RENDERER}
          />
        </Box>

        {/* REFLEX SCORES */}
        {reflexQuestions.map((question) => (
          <Fragment key={question.anchor}>
            {sides_Reflexes.map((side) => {
              const field = question[side.scoreKey];
              const fieldId = `clinicalExamination.reflexes.scores.${field}`;
              return (
                <ReflexField
                  key={side.heading}
                  type="score"
                  label={`${side.heading} ${question.label}`}
                  value={reflexes.scores[field]}
                  onChange={(value) => updateScore(field, value)}
                  disabled={readOnly}
                  ariaLabel={`${side.heading} ${question.label} reflex score`}
                  fieldId={fieldId}
                  errorMessage={errors[fieldId]}
                  placement={{
                    side: side.position,
                    top: getDropdownTop(
                      REFLEX_ANCHORS[question.anchor].dropdownY,
                    ),
                    anchorX: REFLEX_ANCHORS[question.anchor].rightX,
                    connectorGap: REFLEX_ANCHORS[question.anchor].connectorGap,
                  }}
                />
              );
            })}
          </Fragment>
        ))}

        {/* PLANTAR REFLEX */}
        {sides_Reflexes.map((side) => {
          const fieldId = `clinicalExamination.reflexes.${side.plantarKey}`;
          return (
            <ReflexField
              key={side.heading}
              type="plantar"
              label={`${side.heading} Plantar Reflex`}
              value={reflexes[side.plantarKey]}
              onChange={(value) => updatePlantarReflex(side.plantarKey, value)}
              disabled={readOnly}
              ariaLabel={`${side.heading} Plantar Reflex`}
              fieldId={fieldId}
              errorMessage={errors[fieldId]}
              placement={{
                side: side.position,
                top: getDropdownTop(REFLEX_ANCHORS.plantar.dropdownY),
                anchorX: REFLEX_ANCHORS.plantar.rightX,
                connectorGap: REFLEX_ANCHORS.plantar.connectorGap,
              }}
            />
          );
        })}
      </Box>

      {/* MOBILE: CONNECTED ANATOMICAL LAYOUT */}
      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
          "@media (min-width: 768px)": { display: "none" },
        })}
      >
        <MobileReflexLayout
          reflexes={reflexes}
          errors={errors}
          readOnly={readOnly}
          updateScore={updateScore}
          updatePlantarReflex={updatePlantarReflex}
        />
      </Box>
    </Box>
  );
}
// Mobile-only layout. Actual control positions are measured so connectors
// remain attached when labels wrap, validation errors appear, or width changes.
type MobileReflexAnchor = keyof typeof REFLEX_ANCHORS;
type MobileReflexSide = "left" | "right";
type MobileReflexControl = {
  x: number;
  y: number;
  top: number;
  width: number;
};
type MobileReflexMeasurement = {
  width: number;
  height: number;
  controls: Record<
    MobileReflexAnchor,
    Record<MobileReflexSide, MobileReflexControl>
  >;
};
interface MobileReflexLayoutProps {
  reflexes: AFPReflexExamination;
  errors: AFPValidationErrors;
  readOnly: boolean;
  updateScore: (field: ReflexScoreField, value: ReflexScoreCode) => void;
  updatePlantarReflex: (field: PlantarField, value: PlantarReflexValue) => void;
}
function MobileReflexLayout({
  reflexes,
  errors,
  readOnly,
  updateScore,
  updatePlantarReflex,
}: MobileReflexLayoutProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [measurement, setMeasurement] =
    useState<MobileReflexMeasurement | null>(null);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const bounds = stage.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return; // Hidden at md and above.
      const controls = {} as MobileReflexMeasurement["controls"];
      for (const anchor of Object.keys(
        REFLEX_ANCHORS,
      ) as MobileReflexAnchor[]) {
        controls[anchor] = {} as Record<MobileReflexSide, MobileReflexControl>;
        for (const side of ["left", "right"] as const) {
          const wrapper = stage.querySelector<HTMLElement>(
            `[data-mobile-reflex-anchor="${anchor}"][data-mobile-reflex-side="${side}"]`,
          );
          const control =
            wrapper?.querySelector<HTMLElement>('[role="combobox"]');
          if (!wrapper || !control) return;
          const box = wrapper.getBoundingClientRect();
          const input = control.getBoundingClientRect();
          controls[anchor][side] = {
            x: (side === "left" ? box.right : box.left) - bounds.left,
            y: (input.top + input.bottom) / 2 - bounds.top,
            top: box.top - bounds.top,
            width: box.width,
          };
        }
      }
      setMeasurement({ width: bounds.width, height: bounds.height, controls });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    stage
      .querySelectorAll<HTMLElement>(
        "[data-mobile-reflex-anchor], [role=combobox]",
      )
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  return (
    <Box
      component="div"
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, { width: "100%", overflowX: "auto" })}
    >
      <Box
        component="div"
        ref={stageRef}
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
          position: "relative",
          marginLeft: "auto",
          marginRight: "auto",
          width: "100%",
        })}
        style={{ minWidth: 232, maxWidth: REFLEX_DIAGRAM_LAYOUT.maxStageWidth }}
      >
        {measurement && <MobileReflexBodyDiagram measurement={measurement} />}
        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
            position: "relative",
            display: "grid",
          })}
          style={{
            gridTemplateColumns:
              "clamp(76px, 32%, 112px) minmax(0, 1fr) clamp(76px, 32%, 112px)",
            alignItems: "start",
          }}
        >
          {sides_Reflexes.map((side) => (
            <Box
              component="span"
              key={side.heading}
              sx={{
                position: "relative",
                zIndex: 10,
                marginBottom: "12px",
                borderRadius: "6px",
                backgroundColor: "#eaf3ff",
                paddingLeft: "8px",
                paddingRight: "8px",
                paddingTop: "4px",
                paddingBottom: "4px",
                textAlign: "center",
                fontSize: AFP_FONT_SIZE.reflexPanelSideBadge,
                fontWeight: AFP_FONT_WEIGHT.reflexPanelSideBadge,
                color: "#1752a0",
              }}
              style={{
                gridColumn: side.position === "left" ? 1 : 3,
                gridRow: 1,
              }}
            >
              {side.heading}
            </Box>
          ))}
          {reflexQuestions.map((question, index) => (
            <Fragment key={question.anchor}>
              {sides_Reflexes.map((side) => {
                const field = question[side.scoreKey];
                const fieldId = `clinicalExamination.reflexes.scores.${field}`;
                return (
                  <Box
                    component="div"
                    key={side.heading}
                    data-mobile-reflex-anchor={question.anchor}
                    data-mobile-reflex-side={side.position}
                    sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
                      position: "relative",
                      zIndex: 10,
                      minWidth: "0px",
                    })}
                    style={{
                      gridColumn: side.position === "left" ? 1 : 3,
                      gridRow: index + 2,
                      minHeight: 78,
                      paddingBottom: 12,
                    }}
                  >
                    <ReflexField
                      type="score"
                      label={question.label}
                      value={reflexes.scores[field]}
                      onChange={(value) => updateScore(field, value)}
                      disabled={readOnly}
                      ariaLabel={`${side.heading} ${question.label} reflex score`}
                      fieldId={fieldId}
                      errorMessage={errors[fieldId]}
                      connectedMobile
                    />
                  </Box>
                );
              })}
            </Fragment>
          ))}
          {sides_Reflexes.map((side) => {
            const fieldId = `clinicalExamination.reflexes.${side.plantarKey}`;
            return (
              <Box
                component="div"
                key={side.heading}
                data-mobile-reflex-anchor="plantar"
                data-mobile-reflex-side={side.position}
                sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
                  position: "relative",
                  zIndex: 10,
                  minWidth: "0px",
                })}
                style={{
                  gridColumn: side.position === "left" ? 1 : 3,
                  gridRow: reflexQuestions.length + 2,
                  minHeight: 78,
                  paddingBottom: 12,
                }}
              >
                <ReflexField
                  type="plantar"
                  label="Plantar Reflex"
                  value={reflexes[side.plantarKey]}
                  onChange={(value) =>
                    updatePlantarReflex(side.plantarKey, value)
                  }
                  disabled={readOnly}
                  ariaLabel={`${side.heading} Plantar Reflex`}
                  fieldId={fieldId}
                  errorMessage={errors[fieldId]}
                  connectedMobile
                />
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
function MobileReflexBodyDiagram({
  measurement,
}: {
  measurement: MobileReflexMeasurement;
}) {
  const { width, height, controls } = measurement;
  const center = width / 2;
  const rowCenter = (site: MobileReflexAnchor) =>
    (controls[site].left.y + controls[site].right.y) / 2;
  const maxAnchorOffset = Math.max(
    ...Object.values(REFLEX_ANCHORS).map((site) =>
      Math.abs(site.rightX - BODY_CENTER),
    ),
  );
  const controlWidth = Math.max(
    ...Object.values(controls).flatMap((row) => [
      row.left.width,
      row.right.width,
    ]),
  );
  const scale = Math.min(
    REFLEX_DIAGRAM_LAYOUT.width / REFLEX_DIAGRAM_LAYOUT.viewBoxWidth,
    (center - controlWidth - 5) / maxAnchorOffset,
  );
  const shoulder = Math.max(
    2 * REFLEX_BODY_GEOMETRY.headRadius * scale + 8,
    Math.min(
      controls.brachioradialis.left.top,
      controls.brachioradialis.right.top,
    ) - 6,
  );
  const knee = rowCenter("patellar");
  const ankle = rowCenter("plantar");
  const elbow = shoulder + REFLEX_BODY_GEOMETRY.armDrop * scale;
  const torsoEnd = knee - REFLEX_BODY_GEOMETRY.thighDrop * scale;
  const mapX = (x: number) => center + (x - BODY_CENTER) * scale;
  const mapY = (y: number) => {
    if (y <= ELBOW_Y) return shoulder + (y - SHOULDER_Y) * scale;
    if (y <= REFLEX_BODY_GEOMETRY.torsoEndY) {
      return (
        elbow +
        ((y - ELBOW_Y) * (torsoEnd - elbow)) /
          (REFLEX_BODY_GEOMETRY.torsoEndY - ELBOW_Y)
      );
    }
    if (y <= KNEE_Y) return knee + (y - KNEE_Y) * scale;
    return (
      knee +
      ((y - KNEE_Y) * (ankle - knee)) / (REFLEX_BODY_GEOMETRY.ankleY - KNEE_Y)
    );
  };
  return (
    <Box
      component="svg"
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      focusable="false"
      sx={{
        pointerEvents: "none",
        position: "absolute",
        inset: 0,
        zIndex: 0,
        height: "100%",
        width: "100%",
        display: "block",
      }}
    >
      <circle
        cx={center}
        cy={mapY(REFLEX_BODY_GEOMETRY.headCenterY)}
        r={REFLEX_BODY_GEOMETRY.headRadius * scale}
        fill="none"
        stroke="#475569"
        strokeWidth="2"
      />
      {BODY_LINES.map(([x1, y1, x2, y2], index) => (
        <line
          key={index}
          x1={mapX(x1)}
          y1={mapY(y1)}
          x2={mapX(x2)}
          y2={mapY(y2)}
          stroke="#475569"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ))}
      {(Object.keys(REFLEX_ANCHORS) as MobileReflexAnchor[]).map((anchor) => {
        const site = REFLEX_ANCHORS[anchor];
        const y = mapY(site.y);
        return (
          <g key={anchor}>
            {(["left", "right"] as const).map((side) => {
              const x = mapX(side === "left" ? site.rightX : site.leftX);
              const control = controls[anchor][side];
              return (
                <g key={side}>
                  <line
                    x1={control.x}
                    y1={control.y}
                    x2={x}
                    y2={y}
                    stroke="#8ba6c4"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r="3.5"
                    fill="#2563eb"
                    stroke="#ffffff"
                    strokeWidth="1"
                  />
                </g>
              );
            })}
          </g>
        );
      })}
    </Box>
  );
}
// ===== Merged source: SignsSymptomsSection(4).tsx =====
type YesNoUnknownSignsField =
  | "feverWhenParalysisBegan"
  | "musclePainWhenParalysisBegan"
  | "paralysisAsymmetric"
  | "paralysisMovedUpward"
  | "sensationPresentAtParalysisSite"
  | "childAtHealthFacility";
type HealthFacilityTextField =
  | "otherFacilityName"
  | "notificationDate"
  | "medicalRecordNumber";
interface SignsSymptomsSectionProps {
  facilityOptions?: AFPFacilityOption[];
}
interface QuestionRowProps {
  number: number;
  label: string;
  value: YesNoUnknown;
  onChange: (value: YesNoUnknown) => void;
  disabled?: boolean;
  fieldId: string;
  error?: string;
}
// Existing question configuration
const questions: {
  number: number;
  label: string;
  field: YesNoUnknownSignsField;
}[] = [
  {
    number: 1,
    label: "Fever when paralysis began?",
    field: "feverWhenParalysisBegan",
  },
  {
    number: 2,
    label: "Muscle pain when paralysis began?",
    field: "musclePainWhenParalysisBegan",
  },
  {
    number: 4,
    label: "Is paralysis asymmetric (NOT equal) on each side of body?",
    field: "paralysisAsymmetric",
  },
  {
    number: 5,
    label: "Did paralysis begin in feet or hands and move upward over time?",
    field: "paralysisMovedUpward",
  },
  {
    number: 6,
    label: "Is sensation present in the site of paralysis?",
    field: "sensationPresentAtParalysisSite",
  },
  {
    number: 7,
    label: "Was / has the child been at a health facility?",
    field: "childAtHealthFacility",
  },
];
const paralysisSiteOptions: {
  value: AFPParalysisSite;
  label: string;
}[] = [
  { value: "right_arm", label: "Right Arm" },
  { value: "left_arm", label: "Left Arm" },
  { value: "right_leg", label: "Right Leg" },
  { value: "left_leg", label: "Left Leg" },
  { value: "neck", label: "Neck" },
  { value: "face", label: "Face" },
];
const fieldLabelClass = {
  marginBottom: "6px",
  display: "block",
  fontSize: AFP_FONT_SIZE.signsFacilityFieldLabel,
  fontWeight: AFP_FONT_WEIGHT.signsFacilityFieldLabel,
  color: "#52677e",
};
const facilityTextFieldSx = {
  "& .MuiOutlinedInput-root": {
    height: 38,
    borderRadius: "8px",
    backgroundColor: "#ffffff",
  },
  "& input": {
    py: "7px",
    fontSize: AFP_FONT_SIZE.textInput,
    fontWeight: AFP_FONT_WEIGHT.textInput,
  },
};
const otherParalysisTextFieldSx = {
  "& .MuiOutlinedInput-root": {
    minHeight: 38,
    borderRadius: "8px",
    backgroundColor: "#ffffff",
  },
  "& input": {
    py: "8px",
    fontSize: AFP_FONT_SIZE.textInput,
    fontWeight: AFP_FONT_WEIGHT.textInput,
  },
};
// =========================================================
// REUSABLE QUESTION ROW WITH MUI VALIDATION
// =========================================================
function QuestionRow({
  number,
  label,
  value,
  onChange,
  disabled = false,
  fieldId,
  error = "",
}: QuestionRowProps) {
  return (
    <ValidatedField
      fieldId={fieldId}
      error={error}
      sx={{ borderBottom: "1px solid", borderColor: "#dde7f0" }}
    >
      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
          display: "grid",
          gap: "12px",
          paddingTop: "16px",
          paddingBottom: "16px",
          "@media (min-width: 640px)": {
            gridTemplateColumns: "minmax(0,1fr) auto",
            alignItems: "flex-start",
          },
        })}
      >
        <FieldLabel
          fieldId={fieldId}
          component="p"
          sx={{
            margin: "0px",
            paddingTop: "4px",
            fontSize: AFP_FONT_SIZE.signsQuestion,
            fontWeight: AFP_FONT_WEIGHT.signsQuestion,
            lineHeight: "20px",
            color: "#173b69",
          }}
        >
          {number}. {label}
        </FieldLabel>

        <YesNoUnknownField
          value={value}
          onChange={onChange}
          disabled={disabled}
          ariaLabel={`${number}. ${label}`}
          error={Boolean(error)}
          errorId={`${fieldId}-error`}
        />
      </Box>
    </ValidatedField>
  );
}
// =========================================================
// SIGNS / SYMPTOMS SECTION
// =========================================================
function SignsSymptomsSection({ facilityOptions }: SignsSymptomsSectionProps) {
  const { data, updateData, readOnly } = useAFPForm();
  // NEW: shared submission validation errors
  const { errors } = useAFPValidation();
  const signs = data.signsSymptoms;
  const healthFacility = signs.healthFacility;
  const facilities =
    facilityOptions && facilityOptions.length > 0
      ? facilityOptions
      : AFP_DEMO_FACILITY_OPTIONS;
  const facilitySelectOptions = [
    ...facilities.filter((option) => option.value !== AFP_OTHER_FACILITY_VALUE),
    AFP_OTHER_FACILITY_OPTION,
  ];
  const updateSigns = (
    updater: (previous: AFPSignsSymptoms) => AFPSignsSymptoms,
  ) => {
    updateData((previous) => ({
      ...previous,
      signsSymptoms: updater(previous.signsSymptoms),
    }));
  };
  const updateYesNoUnknownField = (
    field: YesNoUnknownSignsField,
    value: YesNoUnknown,
  ) => {
    updateSigns((previous) => {
      const next = {
        ...previous,
        [field]: value,
      };
      // Clear Question 7 details when answer is not Yes.
      if (field === "childAtHealthFacility" && value !== "yes") {
        return {
          ...next,
          healthFacility: {
            selectedFacilityOption: "",
            otherFacilityName: "",
            notificationDate: "",
            medicalRecordNumber: "",
          },
        };
      }
      return next;
    });
  };
  const toggleParalysisSite = (site: AFPParalysisSite, checked: boolean) => {
    updateSigns((previous) => {
      const nextSites = checked
        ? previous.siteOfParalysis.includes(site)
          ? previous.siteOfParalysis
          : [...previous.siteOfParalysis, site]
        : previous.siteOfParalysis.filter(
            (currentSite) => currentSite !== site,
          );
      return {
        ...previous,
        siteOfParalysis: nextSites,
        otherParalysisSite: nextSites.includes("other")
          ? previous.otherParalysisSite
          : "",
      };
    });
  };
  const updateOtherParalysisSite = (value: string) => {
    updateSigns((previous) => ({
      ...previous,
      otherParalysisSite: value,
    }));
  };
  const updateHealthFacilityField = (
    field: HealthFacilityTextField,
    value: string,
  ) => {
    updateSigns((previous) => ({
      ...previous,
      healthFacility: {
        ...previous.healthFacility,
        [field]: value,
      },
    }));
  };
  const updateFacilityOption = (value: string) => {
    updateSigns((previous) => ({
      ...previous,
      healthFacility: {
        ...previous.healthFacility,
        selectedFacilityOption: value,
        otherFacilityName:
          value === AFP_OTHER_FACILITY_VALUE
            ? previous.healthFacility.otherFacilityName
            : "",
      },
    }));
  };
  const hasOtherParalysisSite = signs.siteOfParalysis.includes("other");
  const showHealthFacilityDetails = signs.childAtHealthFacility === "yes";
  const showOtherFacilityName =
    healthFacility.selectedFacilityOption === AFP_OTHER_FACILITY_VALUE;
  // NEW: Date validation error
  const notificationDateError =
    errors["signsSymptoms.healthFacility.notificationDate"] ?? "";
  return (
    <Box
      component="section"
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_SECTION_CARD_SX)}
    >
      {/* SECTION HEADER */}
      <AFPPlainSectionHeader
        title="Signs / Symptoms"
        sx={AFP_CLINICAL_HEADER_SX}
      />

      {/* QUESTIONS 1, 2, 4, 5, 6, 7 AND QUESTION 3 */}
      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
          display: "grid",
          gridTemplateColumns: "repeat(1, minmax(0, 1fr))",
          paddingLeft: "20px",
          paddingRight: "20px",
          "@media (min-width: 640px)": {
            paddingLeft: "28px",
            paddingRight: "28px",
          },
          "@media (min-width: 1024px)": {
            gridTemplateColumns: "minmax(0,1.25fr) minmax(280px,0.85fr)",
            gridTemplateRows: "auto 1fr",
            columnGap: "28px",
          },
        })}
      >
        {/* LEFT SIDE: QUESTIONS 1, 2, 4, 5, 6, 7 */}
        {/* QUESTIONS 1 AND 2 */}
        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
            "@media (min-width: 1024px)": {
              gridColumnStart: 1,
              gridRowStart: 1,
            },
          })}
        >
          {questions
            .filter(({ number }) => number <= 2)
            .map(({ number, label, field }) => (
              <QuestionRow
                key={number}
                number={number}
                label={label}
                value={signs[field]}
                onChange={(value) => updateYesNoUnknownField(field, value)}
                disabled={readOnly}
                fieldId={`signsSymptoms.${field}`}
                error={errors[`signsSymptoms.${field}`]}
              />
            ))}
        </Box>

        {/* =====================================================
            QUESTION 3: SITE OF PARALYSIS
           ===================================================== */}

        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
            paddingTop: "16px",
            paddingBottom: "16px",
            "@media (min-width: 1024px)": {
              gridColumnStart: 2,
              gridRowStart: 1,
              gridRow: "span 2 / span 2",
              borderLeft: "1px solid",
              borderColor: "#dde7f0",
              paddingLeft: "24px",
            },
          })}
        >
          <ValidatedField
            fieldId="signsSymptoms.siteOfParalysis"
            error={errors["signsSymptoms.siteOfParalysis"]}
          >
            <FormControl
              component="fieldset"
              fullWidth
              error={Boolean(errors["signsSymptoms.siteOfParalysis"])}
              sx={{ minWidth: 0 }}
            >
              <FormLabel
                component="legend"
                sx={{
                  display: "block",
                  m: 0,
                  mb: 2,
                  color: "#173b69",
                  "&.Mui-focused": { color: "#173b69" },
                }}
              >
                <FieldLabel
                  component="span"
                  fieldId="signsSymptoms.siteOfParalysis"
                  sx={{
                    fontSize: AFP_FONT_SIZE.signsQuestion,
                    fontWeight: AFP_FONT_WEIGHT.signsQuestion,
                    color: "#173b69",
                  }}
                >
                  3. SITE OF PARALYSIS
                </FieldLabel>
              </FormLabel>

              <FormGroup
                aria-label="Site of paralysis"
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  columnGap: "20px",
                  rowGap: "12px",
                  outline: errors["signsSymptoms.siteOfParalysis"]
                    ? "1px solid"
                    : "none",
                  outlineColor: "error.main",
                  outlineOffset: 5,
                  borderRadius: "4px",
                }}
              >
                {paralysisSiteOptions.map((option) => (
                  <CheckboxField
                    key={option.value}
                    label={option.label}
                    checked={signs.siteOfParalysis.includes(option.value)}
                    onChange={(checked) =>
                      toggleParalysisSite(option.value, checked)
                    }
                    disabled={readOnly}
                  />
                ))}
              </FormGroup>
            </FormControl>
          </ValidatedField>

          {/* OTHER PARALYSIS SITE */}
          <Box
            component="div"
            sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
              marginTop: "12px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            })}
          >
            <Box
              component="div"
              sx={mergeAfpSx(AFP_BOX_SIZING_SX, { flexShrink: 0 })}
            >
              <CheckboxField
                label="Other"
                checked={hasOtherParalysisSite}
                onChange={(checked) => toggleParalysisSite("other", checked)}
                disabled={readOnly}
              />
            </Box>

            {hasOtherParalysisSite && (
              <ValidatedField
                fieldId="signsSymptoms.otherParalysisSite"
                error={errors["signsSymptoms.otherParalysisSite"]}
                sx={{ minWidth: "0px", maxWidth: "260px", flex: "1 1 0%" }}
              >
                <TextField
                  value={signs.otherParalysisSite}
                  onChange={(event) =>
                    updateOtherParalysisSite(event.target.value)
                  }
                  disabled={readOnly}
                  error={Boolean(errors["signsSymptoms.otherParalysisSite"])}
                  size="small"
                  fullWidth
                  placeholder="Specify other"
                  aria-label="Specify other site of paralysis"
                  slotProps={{
                    htmlInput: {
                      maxLength: 150,
                    },
                  }}
                  sx={otherParalysisTextFieldSx}
                />
              </ValidatedField>
            )}
          </Box>
        </Box>
        {/* QUESTIONS 4, 5, 6 AND 7 */}
        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
            "@media (min-width: 1024px)": {
              gridColumnStart: 1,
              gridRowStart: 2,
            },
          })}
        >
          {questions
            .filter(({ number }) => number >= 4)
            .map(({ number, label, field }) => (
              <QuestionRow
                key={number}
                number={number}
                label={label}
                value={signs[field]}
                onChange={(value) => updateYesNoUnknownField(field, value)}
                disabled={readOnly}
                fieldId={`signsSymptoms.${field}`}
                error={errors[`signsSymptoms.${field}`]}
              />
            ))}
        </Box>
      </Box>

      {/* =====================================================
            QUESTION 7 DEPENDENT DETAILS
           ===================================================== */}

      {showHealthFacilityDetails && (
        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
            width: "max-content",
            height: "max-content",
            marginLeft: "20px",
            marginRight: "20px",
            marginBottom: "20px",
            marginTop: "12px",
            borderRadius: "8px",
            border: "1px solid",
            borderColor: "#d6e2ef",
            backgroundColor: "#f1f6fc",
            paddingLeft: "16px",
            paddingRight: "16px",
            paddingTop: "12px",
            paddingBottom: "12px",
            "@media (min-width: 640px)": {
              marginLeft: "28px",
              marginRight: "28px",
            },
          })}
        >
          <Box
            component="div"
            sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
              display: "grid",
              gridTemplateColumns: "repeat(1, minmax(0, 1fr))",
              rowGap: "12px",
              "@media (min-width: 640px)": {
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                columnGap: "12px",
              },
              "@media (min-width: 1024px)": {
                gridTemplateColumns: "minmax(0,1fr) 230px 220px",
                alignItems: "flex-start",
                columnGap: "20px",
              },
            })}
          >
            <Box
              component="div"
              sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
                "@media (min-width: 640px)": { gridColumn: "span 2 / span 2" },
                "@media (min-width: 1024px)": { gridColumn: "span 1 / span 1" },
              })}
            >
              {/* HEALTH FACILITY */}
              <ValidatedField
                fieldId="signsSymptoms.healthFacility.selectedFacilityOption"
                error={
                  errors["signsSymptoms.healthFacility.selectedFacilityOption"]
                }
              >
                <FieldLabel
                  fieldId="signsSymptoms.healthFacility.selectedFacilityOption"
                  sx={mergeAfpSx(fieldLabelClass, {
                    "@media (min-width: 1024px)": { lineHeight: "16px" },
                  })}
                >
                  Select the health facility from the dropdown
                </FieldLabel>

                <Autocomplete
                  options={facilitySelectOptions}
                  value={
                    facilitySelectOptions.find(
                      (option) =>
                        option.value === healthFacility.selectedFacilityOption,
                    ) ?? null
                  }
                  getOptionLabel={(option) => option.label}
                  isOptionEqualToValue={(option, value) =>
                    option.value === value.value
                  }
                  onChange={(_event, selected) =>
                    updateFacilityOption(selected?.value ?? "")
                  }
                  disabled={readOnly}
                  size="small"
                  fullWidth
                  autoHighlight
                  openOnFocus
                  noOptionsText="No health facilities found"
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="List of health facilities"
                      error={Boolean(
                        errors[
                          "signsSymptoms.healthFacility.selectedFacilityOption"
                        ],
                      )}
                      slotProps={{
                        ...params.slotProps,
                        htmlInput: {
                          ...params.slotProps.htmlInput,
                          "aria-label": "Health facility",
                          "aria-describedby": errors[
                            "signsSymptoms.healthFacility.selectedFacilityOption"
                          ]
                            ? "signsSymptoms.healthFacility.selectedFacilityOption-error"
                            : undefined,
                        },
                      }}
                      sx={facilityTextFieldSx}
                    />
                  )}
                />
              </ValidatedField>

              {showOtherFacilityName && (
                <ValidatedField
                  fieldId="signsSymptoms.healthFacility.otherFacilityName"
                  error={
                    errors["signsSymptoms.healthFacility.otherFacilityName"]
                  }
                  sx={{ marginTop: "12px", minWidth: "0px" }}
                >
                  <FieldLabel
                    fieldId="signsSymptoms.healthFacility.otherFacilityName"
                    htmlFor="afp-other-facility-name"
                    sx={fieldLabelClass}
                  >
                    Facility name
                  </FieldLabel>

                  <TextField
                    id="afp-other-facility-name"
                    value={healthFacility.otherFacilityName}
                    onChange={(event) =>
                      updateHealthFacilityField(
                        "otherFacilityName",
                        event.target.value,
                      )
                    }
                    disabled={readOnly}
                    error={Boolean(
                      errors["signsSymptoms.healthFacility.otherFacilityName"],
                    )}
                    fullWidth
                    size="small"
                    placeholder="Enter health facility name"
                    slotProps={{
                      htmlInput: {
                        maxLength: 200,
                      },
                    }}
                    sx={facilityTextFieldSx}
                  />
                </ValidatedField>
              )}
            </Box>

            {/* ==========================================
          COLUMN 2: DATE OF NOTIFICATION
         ========================================== */}

            <ValidatedField
              fieldId="signsSymptoms.healthFacility.notificationDate"
              error={notificationDateError}
              sx={{ minWidth: "0px" }}
            >
              <FieldLabel
                fieldId="signsSymptoms.healthFacility.notificationDate"
                sx={mergeAfpSx(fieldLabelClass, {
                  "@media (min-width: 1024px)": { lineHeight: "16px" },
                })}
              >
                Date of notification
              </FieldLabel>

              <Box
                component="div"
                sx={mergeAfpSx(
                  AFP_BOX_SIZING_SX,
                  mergeAfpSx(
                    {
                      "@media (min-width: 1024px)": {
                        "& .MuiTextField-root": { maxWidth: "none !important" },
                      },
                    },
                    notificationDateError
                      ? { "& .MuiFormHelperText-root": { display: "none" } }
                      : {},
                  ),
                )}
              >
                <DateField
                  value={healthFacility.notificationDate}
                  onChange={(value) =>
                    updateHealthFacilityField("notificationDate", value)
                  }
                  disabled={readOnly}
                  noFuture
                  ariaLabel="Date of notification"
                  errorMessage={notificationDateError}
                />
              </Box>
            </ValidatedField>

            {/* ==========================================
          COLUMN 3: MEDICAL RECORD
         ========================================== */}

            <ValidatedField
              fieldId="signsSymptoms.healthFacility.medicalRecordNumber"
              error={errors["signsSymptoms.healthFacility.medicalRecordNumber"]}
              sx={{ minWidth: "0px" }}
            >
              <FieldLabel
                fieldId="signsSymptoms.healthFacility.medicalRecordNumber"
                htmlFor="afp-medical-record-number"
                sx={mergeAfpSx(fieldLabelClass, {
                  "@media (min-width: 1024px)": { lineHeight: "16px" },
                })}
              >
                Hospital Record
              </FieldLabel>

              <TextField
                id="afp-medical-record-number"
                value={healthFacility.medicalRecordNumber}
                onChange={(event) =>
                  updateHealthFacilityField(
                    "medicalRecordNumber",
                    event.target.value,
                  )
                }
                disabled={readOnly}
                error={Boolean(
                  errors["signsSymptoms.healthFacility.medicalRecordNumber"],
                )}
                fullWidth
                size="small"
                placeholder="Enter record number"
                slotProps={{
                  htmlInput: {
                    maxLength: 100,
                  },
                }}
                sx={facilityTextFieldSx}
              />
            </ValidatedField>
          </Box>
        </Box>
      )}
    </Box>
  );
}
// ===== Merged source: TravelHistorySection(2).tsx =====
function TravelHistorySection() {
  const { data, updateData, readOnly } = useAFPForm();
  // NEW: Shared Submit Form validation.
  const { errors } = useAFPValidation();
  const travelHistory = data.travelHistory;
  const updateTravelHistory = (
    updater: (previous: AFPTravelHistory) => AFPTravelHistory,
  ) => {
    updateData((previous) => ({
      ...previous,
      travelHistory: updater(previous.travelHistory),
    }));
  };
  // Travel availability toggle
  const handleTravelAvailabilityChange = (checked: boolean) => {
    updateTravelHistory((previous) =>
      checked
        ? {
            ...previous,
            travelOutsideAreaLast30Days: true,
          }
        : {
            travelOutsideAreaLast30Days: false,
            notifiedToConcernedDsfpSimo: false,
            notificationDate: "",
          },
    );
  };
  // DSFP / SIMO notification toggle
  const handleDsfpSimoChange = (checked: boolean) => {
    updateTravelHistory((previous) => ({
      ...previous,
      notifiedToConcernedDsfpSimo: checked,
      notificationDate: checked ? previous.notificationDate : "",
    }));
  };
  // Update notification date
  const updateNotificationDate = (value: string) => {
    updateTravelHistory((previous) => ({
      ...previous,
      notificationDate: value,
    }));
  };
  const notificationDateFieldId = "travelHistory.notificationDate";
  const notificationDateError = errors[notificationDateFieldId] ?? "";
  return (
    <Box
      component="section"
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_SECTION_CARD_SX)}
    >
      {/* SECTION HEADER */}
      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_TOGGLE_HEADER_SX)}
      >
        <Box
          component="h2"
          sx={mergeAfpSx(AFP_HEADING_RESET_SX, AFP_SECTION_TITLE_SX)}
        >
          Travel History
        </Box>

        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
            display: "flex",
            width: "fit-content",
            maxWidth: "100%",
            alignItems: "center",
            gap: "8px",
            borderRadius: "12px",
            backgroundColor: "#deebfb",
            paddingLeft: "12px",
            paddingRight: "12px",
            paddingTop: "6px",
            paddingBottom: "6px",
          })}
        >
          <Box
            component="span"
            sx={{
              fontSize: AFP_FONT_SIZE.travelHeaderToggleLabel,
              fontWeight: AFP_FONT_WEIGHT.travelHeaderToggleLabel,
              lineHeight: "16px",
              color: "#173b69",
            }}
          >
            Travel outside area in last 30 days?
          </Box>

          <ToggleSwitch
            checked={travelHistory.travelOutsideAreaLast30Days}
            onChange={handleTravelAvailabilityChange}
            disabled={readOnly}
            ariaLabel="Travel outside area in last 30 days"
          />

          <FlightOutlinedIcon
            aria-hidden="true"
            sx={{
              ml: 0.5,
              fontSize: 18,
              color: "#173b69",
            }}
          />
        </Box>
      </Box>

      {/* TRAVEL HISTORY CONTENT */}
      {!travelHistory.travelOutsideAreaLast30Days ? (
        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
            paddingLeft: "20px",
            paddingRight: "20px",
            paddingTop: "24px",
            paddingBottom: "24px",
            fontSize: AFP_FONT_SIZE.travelHiddenNotice,
            lineHeight: "20px",
            color: "#718096",
            "@media (min-width: 640px)": {
              paddingLeft: "28px",
              paddingRight: "28px",
            },
          })}
        >
          Travel history details are currently hidden.
        </Box>
      ) : (
        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_SECTION_BODY_PADDING_SX)}
        >
          {/* AFP-SPECIFIC DSFP / SIMO FIELD */}
          <Box
            component="div"
            sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
              marginTop: "20px",
              maxWidth: "560px",
              borderRadius: "8px",
              border: "1px solid",
              borderColor: "#cbdced",
              backgroundColor: "#eff6ff",
              paddingLeft: "16px",
              paddingRight: "16px",
              paddingTop: "16px",
              paddingBottom: "16px",
              "@media (min-width: 640px)": {
                paddingLeft: "20px",
                paddingRight: "20px",
              },
            })}
          >
            <Box
              component="div"
              sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_INLINE_INFO_ROW_SX)}
            >
              <Box
                component="p"
                sx={mergeAfpSx(AFP_PARAGRAPH_RESET_SX, {
                  margin: "0px",
                  fontSize: AFP_FONT_SIZE.travelNotificationQuestion,
                  fontWeight: AFP_FONT_WEIGHT.travelNotificationQuestion,
                  lineHeight: "20px",
                  color: "#173b69",
                })}
              >
                Notified to concerned DSFP / SIMO (for additional cases and
                ORI)?
              </Box>

              <ToggleSwitch
                checked={travelHistory.notifiedToConcernedDsfpSimo}
                onChange={handleDsfpSimoChange}
                disabled={readOnly}
                ariaLabel="Notified to concerned DSFP or SIMO for additional cases and ORI"
              />
            </Box>

            {travelHistory.notifiedToConcernedDsfpSimo && (
              <Box
                component="div"
                sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
                  marginTop: "16px",
                  display: "grid",
                  gap: "8px",
                  "@media (min-width: 640px)": {
                    gridTemplateColumns: "max-content 190px",
                    alignItems: "flex-start",
                  },
                })}
              >
                <FieldLabel
                  fieldId={notificationDateFieldId}
                  sx={{
                    paddingTop: "8px",
                    fontSize: AFP_FONT_SIZE.travelDateLabel,
                    fontWeight: AFP_FONT_WEIGHT.travelDateLabel,
                    color: "#173b69",
                  }}
                >
                  Date of notification
                </FieldLabel>

                <ValidatedField
                  fieldId={notificationDateFieldId}
                  error={notificationDateError}
                  sx={AFP_DATE_HELPER_SX}
                >
                  <Box
                    component="div"
                    sx={mergeAfpSx(
                      AFP_BOX_SIZING_SX,
                      notificationDateError
                        ? { "& .MuiFormHelperText-root": { display: "none" } }
                        : {},
                    )}
                  >
                    <DateField
                      value={travelHistory.notificationDate}
                      onChange={updateNotificationDate}
                      disabled={readOnly}
                      noFuture
                      ariaLabel="DSFP SIMO date of notification"
                      errorMessage={notificationDateError}
                    />
                  </Box>
                </ValidatedField>
              </Box>
            )}
          </Box>
        </Box>
      )}
    </Box>
  );
}
// ===== Merged source: VaccinationHistorySection(3).tsx =====
type DoseEntryField = "opvCampaignDoses" | "opvRoutineDoses" | "ipvDoses";
type VaccinationDateField =
  | "lastOpvDoseBeforeParalysisDate"
  | "lastIpvDoseBeforeParalysisDate"
  | "opvAfterParalysisDate";
interface QuestionConfig<T extends string> {
  number: number;
  label: string;
  field: T;
}
interface DoseQuestionProps {
  number: number;
  label: string;
  fieldId: string;
  value: AFPVaccinationDoseEntry;
  disabled?: boolean;
  onSourceChange: (value: VaccinationRecordSource) => void;
  onDoseChange: (value: number | null) => void;
  sourceError?: string;
  doseError?: string;
}
interface DateQuestionProps {
  number: number;
  label: string;
  fieldId: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
}
// =========================================================
// QUESTION CONFIGURATIONS — UNCHANGED
// =========================================================
const doseQuestions: QuestionConfig<DoseEntryField>[] = [
  {
    number: 1,
    label:
      "Number of OPV doses received through campaigns (e.g. NID, Mop-up, MNT)",
    field: "opvCampaignDoses",
  },
  {
    number: 2,
    label: "Number of OPV doses received through routine EPI (DPT/Penta/MR)",
    field: "opvRoutineDoses",
  },
  {
    number: 4,
    label: "IPV doses received",
    field: "ipvDoses",
  },
];
const dateQuestions: QuestionConfig<VaccinationDateField>[] = [
  {
    number: 3,
    label: "Date of last OPV dose before paralysis onset",
    field: "lastOpvDoseBeforeParalysisDate",
  },
  {
    number: 5,
    label: "Date of last IPV dose before paralysis onset",
    field: "lastIpvDoseBeforeParalysisDate",
  },
];
// =========================================================
// SHARED STYLING — UNCHANGED
// =========================================================
const questionLabelClass_VaccinationHistory = {
  margin: "0px",
  paddingTop: "8px",
  fontSize: AFP_FONT_SIZE.vaccinationQuestion,
  fontWeight: AFP_FONT_WEIGHT.vaccinationQuestion,
  lineHeight: "20px",
  color: "#173b69",
};
const questionRowClass_VaccinationHistory = {
  display: "grid",
  gap: "12px",
  borderBottom: "1px solid",
  borderColor: "#e3ebf3",
  paddingTop: "16px",
  paddingBottom: "16px",
  "@media (min-width: 768px)": { alignItems: "flex-start" },
};
const recordSourceSelectSx = {
  minHeight: 38,
  borderRadius: "8px",
  backgroundColor: "#ffffff",
  fontSize: AFP_FONT_SIZE.vaccinationSourceDropdown,
  fontWeight: AFP_FONT_WEIGHT.vaccinationSourceDropdown,
  "& .MuiOutlinedInput-notchedOutline": {
    borderColor: "#b9c8d8",
  },
  "&:hover .MuiOutlinedInput-notchedOutline": {
    borderColor: "#8ca6c1",
  },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "#2563eb",
  },
  "& .MuiSelect-select": {
    py: "8px",
  },
};
function RecordSourceSelect({
  value,
  onChange,
  disabled = false,
  ariaLabel,
  error = false,
  errorId,
}: {
  value: VaccinationRecordSource;
  onChange: (value: VaccinationRecordSource) => void;
  disabled?: boolean;
  ariaLabel: string;
  error?: boolean;
  errorId?: string;
}) {
  const handleChange = (event: SelectChangeEvent<string>) => {
    const selected = event.target.value;
    if (selected === "card" || selected === "history") {
      onChange(selected);
    }
  };
  return (
    <FormControl size="small" fullWidth disabled={disabled} error={error}>
      <Select
        value={value ?? ""}
        onChange={handleChange}
        displayEmpty
        inputProps={{
          "aria-label": ariaLabel,
          "aria-invalid": error || undefined,
          "aria-describedby": error ? errorId : undefined,
        }}
        renderValue={(selected) =>
          !selected ? (
            <Box component="span" sx={{ color: "#94a3b8" }}>
              By Card/ History
            </Box>
          ) : (
            (VACCINATION_RECORD_SOURCE_OPTIONS.find(
              (option) => option.value === selected,
            )?.label ?? selected)
          )
        }
        sx={{
          ...recordSourceSelectSx,
          "&.Mui-error .MuiOutlinedInput-notchedOutline, &.Mui-error:hover .MuiOutlinedInput-notchedOutline, &.Mui-error.Mui-focused .MuiOutlinedInput-notchedOutline":
            {
              borderColor: "error.main",
            },
        }}
      >
        {VACCINATION_RECORD_SOURCE_OPTIONS.map((option) => (
          <MenuItem
            key={option.value}
            value={option.value}
            sx={AFP_DROPDOWN_OPTION_SX}
          >
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
function DoseQuestion({
  number,
  label,
  fieldId,
  value,
  disabled = false,
  onSourceChange,
  onDoseChange,
  sourceError = "",
  doseError = "",
}: DoseQuestionProps) {
  const sourceFieldId = `${fieldId}.recordSource`;
  const doseFieldId = `${fieldId}.numberOfDoses`;
  return (
    <Box
      component="div"
      sx={mergeAfpSx(
        AFP_BOX_SIZING_SX,
        mergeAfpSx(questionRowClass_VaccinationHistory, {
          "@media (min-width: 768px)": {
            gridTemplateColumns: "minmax(0,1fr) 130px 90px",
          },
        }),
      )}
    >
      <FieldLabel
        fieldId={sourceFieldId}
        component="p"
        sx={questionLabelClass_VaccinationHistory}
      >
        {number}. {label}
      </FieldLabel>

      {/* CARD / HISTORY */}
      <ValidatedField
        fieldId={sourceFieldId}
        error={sourceError}
        sx={AFP_DATE_WRAPPER_SX}
      >
        <RecordSourceSelect
          value={value.recordSource}
          onChange={onSourceChange}
          disabled={disabled}
          ariaLabel={`${label} record source`}
          error={Boolean(sourceError)}
          errorId={`${sourceFieldId}-error`}
        />
      </ValidatedField>

      {/* NUMBER OF DOSES */}
      <ValidatedField
        fieldId={doseFieldId}
        error={doseError}
        sx={AFP_DATE_WRAPPER_SX}
      >
        <SelectField
          value={
            value.numberOfDoses === null ? "" : String(value.numberOfDoses)
          }
          options={VACCINATION_DOSE_OPTIONS}
          onChange={(selected) => {
            const parsed = Number(selected);
            onDoseChange(Number.isInteger(parsed) ? parsed : null);
          }}
          placeholder="Dose"
          ariaLabel={`${label} number of doses`}
          disabled={disabled}
          error={Boolean(doseError)}
          errorId={`${doseFieldId}-error`}
        />
      </ValidatedField>
    </Box>
  );
}
function DateQuestion({
  number,
  label,
  fieldId,
  value,
  onChange,
  disabled = false,
  error = "",
}: DateQuestionProps) {
  return (
    <ValidatedField
      fieldId={fieldId}
      error={error}
      sx={{ borderBottom: "1px solid", borderColor: "#e3ebf3" }}
    >
      <Box
        component="div"
        sx={mergeAfpSx(
          AFP_BOX_SIZING_SX,
          mergeAfpSx(
            {
              display: "grid",
              gap: "12px",
              "@media (min-width: 768px)": {
                gridTemplateColumns: "minmax(0,1fr) 180px",
                alignItems: "flex-start",
              },
            },
            error
              ? { paddingTop: "16px", paddingBottom: "4px" }
              : { paddingTop: "16px", paddingBottom: "16px" },
          ),
        )}
      >
        <FieldLabel
          fieldId={fieldId}
          component="p"
          sx={questionLabelClass_VaccinationHistory}
        >
          {number}. {label}
        </FieldLabel>

        <Box
          component="div"
          sx={mergeAfpSx(
            AFP_BOX_SIZING_SX,
            error ? { "& .MuiFormHelperText-root": { display: "none" } } : {},
          )}
        >
          <DateField
            value={value}
            onChange={onChange}
            disabled={disabled}
            noFuture
            ariaLabel={label}
            errorMessage={error}
          />
        </Box>
      </Box>
    </ValidatedField>
  );
}
function VaccinationHistorySection() {
  const { data, updateData, readOnly } = useAFPForm();
  // NEW: shared submission validation.
  const { errors } = useAFPValidation();
  const vaccination = data.vaccinationHistory;
  const updateVaccination = (
    updater: (previous: AFPVaccinationHistory) => AFPVaccinationHistory,
  ) => {
    updateData((previous) => ({
      ...previous,
      vaccinationHistory: updater(previous.vaccinationHistory),
    }));
  };
  const handleAvailabilityChange = (available: boolean) => {
    updateData((previous) => ({
      ...previous,
      vaccinationHistory: available
        ? {
            ...previous.vaccinationHistory,
            available: true,
          }
        : {
            available: false,
            opvCampaignDoses: {
              recordSource: null,
              numberOfDoses: null,
            },
            opvRoutineDoses: {
              recordSource: null,
              numberOfDoses: null,
            },
            lastOpvDoseBeforeParalysisDate: "",
            ipvDoses: {
              recordSource: null,
              numberOfDoses: null,
            },
            lastIpvDoseBeforeParalysisDate: "",
            opvGivenAfterParalysis: null,
            opvAfterParalysisDate: "",
          },
    }));
  };
  const updateDoseEntry = (
    field: DoseEntryField,
    changes: Partial<AFPVaccinationDoseEntry>,
  ) => {
    updateVaccination((previous) => ({
      ...previous,
      [field]: {
        ...previous[field],
        ...changes,
      },
    }));
  };
  const updateDate = (field: VaccinationDateField, value: string) => {
    updateVaccination((previous) => ({
      ...previous,
      [field]: value,
    }));
  };
  const updateOpvAfterParalysis = (value: YesNoUnknown) => {
    updateVaccination((previous) => ({
      ...previous,
      opvGivenAfterParalysis: value,
      opvAfterParalysisDate:
        value === "yes" ? previous.opvAfterParalysisDate : "",
    }));
  };
  const q6FieldId = "vaccinationHistory.opvGivenAfterParalysis";
  const q6Error = errors[q6FieldId] ?? "";
  const opvAfterDateFieldId = "vaccinationHistory.opvAfterParalysisDate";
  const opvAfterDateError = errors[opvAfterDateFieldId] ?? "";
  return (
    <Box
      component="section"
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_SECTION_CARD_SX)}
    >
      {/* SECTION HEADER */}
      <Box
        component="div"
        sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_TOGGLE_HEADER_SX)}
      >
        <Box
          component="h2"
          sx={mergeAfpSx(AFP_HEADING_RESET_SX, AFP_SECTION_TITLE_SX)}
        >
          Vaccination History
        </Box>

        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
            display: "flex",
            width: "fit-content",
            alignItems: "center",
            gap: "8px",
            borderRadius: "12px",
            backgroundColor: "#deebfb",
            paddingLeft: "12px",
            paddingRight: "12px",
            paddingTop: "6px",
            paddingBottom: "6px",
          })}
        >
          <Box
            component="span"
            sx={{
              fontSize: AFP_FONT_SIZE.vaccinationHeaderToggleLabel,
              fontWeight: AFP_FONT_WEIGHT.vaccinationHeaderToggleLabel,
              color: "#173b69",
            }}
          >
            Vaccination history available?
          </Box>

          <ToggleSwitch
            checked={vaccination.available}
            onChange={handleAvailabilityChange}
            disabled={readOnly}
            ariaLabel="Vaccination history available"
          />
        </Box>
      </Box>

      {!vaccination.available ? (
        <Box
          component="div"
          sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
            paddingLeft: "20px",
            paddingRight: "20px",
            paddingTop: "24px",
            paddingBottom: "24px",
            fontSize: AFP_FONT_SIZE.vaccinationHiddenNotice,
            lineHeight: "20px",
            color: "#718096",
            "@media (min-width: 640px)": {
              paddingLeft: "28px",
              paddingRight: "28px",
            },
          })}
        >
          Vaccination history is currently marked as unavailable.
        </Box>
      ) : (
        <>
          <Box
            component="div"
            sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
              display: "grid",
              gridTemplateColumns: "repeat(1, minmax(0, 1fr))",
              columnGap: "40px",
              paddingLeft: "20px",
              paddingRight: "20px",
              "@media (min-width: 640px)": {
                paddingLeft: "28px",
                paddingRight: "28px",
              },
              "@media (min-width: 1280px)": {
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              },
            })}
          >
            {/* LEFT COLUMN: QUESTIONS 1, 2, 4 */}
            <div>
              {doseQuestions.map(({ number, label, field }) => {
                const fieldId = `vaccinationHistory.${field}`;
                return (
                  <DoseQuestion
                    key={field}
                    number={number}
                    label={label}
                    fieldId={fieldId}
                    value={vaccination[field]}
                    onSourceChange={(value) =>
                      updateDoseEntry(field, {
                        recordSource: value,
                      })
                    }
                    onDoseChange={(value) =>
                      updateDoseEntry(field, {
                        numberOfDoses: value,
                      })
                    }
                    disabled={readOnly}
                    sourceError={errors[`${fieldId}.recordSource`]}
                    doseError={errors[`${fieldId}.numberOfDoses`]}
                  />
                );
              })}
            </div>

            <Box
              component="div"
              sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
                "@media (min-width: 1280px)": { paddingTop: "88px" },
              })}
            >
              {dateQuestions.map(({ number, label, field }) => {
                const fieldId = `vaccinationHistory.${field}`;
                return (
                  <DateQuestion
                    key={field}
                    number={number}
                    label={label}
                    fieldId={fieldId}
                    value={vaccination[field]}
                    onChange={(value) => updateDate(field, value)}
                    disabled={readOnly}
                    error={errors[fieldId]}
                  />
                );
              })}
            </Box>
          </Box>

          {/* =================================================
                QUESTION 6
               ================================================= */}

          <Box
            component="div"
            sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
              marginLeft: "20px",
              marginRight: "20px",
              marginBottom: "20px",
              marginTop: "16px",
              borderRadius: "8px",
              border: "1px solid",
              borderColor: "#d6e2ef",
              backgroundColor: "#f1f6fc",
              paddingLeft: "16px",
              paddingRight: "16px",
              paddingTop: "16px",
              paddingBottom: "16px",
              "@media (min-width: 640px)": {
                marginLeft: "28px",
                marginRight: "28px",
                paddingLeft: "20px",
                paddingRight: "20px",
              },
            })}
          >
            <Box
              component="div"
              sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
                display: "flex",
                flexDirection: "column",
                gap: "16px",
                "@media (min-width: 1024px)": {
                  flexDirection: "row",
                  flexWrap: "wrap",
                  alignItems: "center",
                  columnGap: "24px",
                },
              })}
            >
              {/* QUESTION + YES/NO/UNKNOWN */}
              <ValidatedField
                fieldId={q6FieldId}
                error={q6Error}
                sx={AFP_DATE_WRAPPER_SX}
              >
                <Box
                  component="div"
                  sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                    "@media (min-width: 640px)": {
                      flexDirection: "row",
                      alignItems: "center",
                      gap: "12px",
                    },
                  })}
                >
                  <FieldLabel
                    fieldId={q6FieldId}
                    component="p"
                    sx={{
                      margin: "0px",
                      fontSize: AFP_FONT_SIZE.vaccinationPostParalysisQuestion,
                      fontWeight:
                        AFP_FONT_WEIGHT.vaccinationPostParalysisQuestion,
                      lineHeight: "20px",
                      color: "#173b69",
                    }}
                  >
                    6. Was OPV given after paralysis onset?
                  </FieldLabel>

                  <YesNoUnknownField
                    value={vaccination.opvGivenAfterParalysis}
                    onChange={updateOpvAfterParalysis}
                    disabled={readOnly}
                    ariaLabel="Was OPV given after paralysis onset?"
                    error={Boolean(q6Error)}
                    errorId={`${q6FieldId}-error`}
                  />
                </Box>
              </ValidatedField>

              {/* CONDITIONAL DATE */}
              {vaccination.opvGivenAfterParalysis === "yes" && (
                <ValidatedField
                  fieldId={opvAfterDateFieldId}
                  error={opvAfterDateError}
                  sx={AFP_DATE_HELPER_SX}
                >
                  <Box
                    component="div"
                    sx={mergeAfpSx(AFP_BOX_SIZING_SX, {
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      "@media (min-width: 640px)": {
                        flexDirection: "row",
                        alignItems: "center",
                        gap: "12px",
                      },
                    })}
                  >
                    <FieldLabel
                      fieldId={opvAfterDateFieldId}
                      sx={{
                        fontSize:
                          AFP_FONT_SIZE.vaccinationPostParalysisDateLabel,
                        fontWeight:
                          AFP_FONT_WEIGHT.vaccinationPostParalysisDateLabel,
                        color: "#52677e",
                      }}
                    >
                      Date of the OPV
                    </FieldLabel>

                    <Box
                      component="div"
                      sx={mergeAfpSx(
                        AFP_BOX_SIZING_SX,
                        mergeAfpSx(
                          {
                            width: "100%",
                            minWidth: "0px",
                            "@media (min-width: 640px)": {
                              width: "190px",
                              flexShrink: 0,
                            },
                          },
                          opvAfterDateError
                            ? {
                                "& .MuiFormHelperText-root": {
                                  display: "none",
                                },
                              }
                            : {},
                        ),
                      )}
                    >
                      <DateField
                        value={vaccination.opvAfterParalysisDate}
                        onChange={(value) =>
                          updateDate("opvAfterParalysisDate", value)
                        }
                        disabled={readOnly}
                        noFuture
                        ariaLabel="Date of OPV after paralysis onset"
                        errorMessage={opvAfterDateError}
                      />
                    </Box>
                  </Box>
                </ValidatedField>
              )}
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
}
// ===== Merged source: MuscleStrengthSelect.tsx =====
interface MuscleStrengthSelectProps {
  value: MuscleScore;
  onChange: (value: MuscleScore) => void;
  ariaLabel: string;
  disabled?: boolean;
  error?: boolean;
}
function MuscleStrengthSelect({
  value,
  onChange,
  ariaLabel,
  disabled = false,
  error = false,
}: MuscleStrengthSelectProps) {
  const handleChange = (event: SelectChangeEvent<string>) => {
    const rawValue = event.target.value;
    const numericValue = Number(rawValue);
    const isValid = MUSCLE_STRENGTH_OPTIONS.some(
      (option) => option.value === numericValue,
    );
    if (!isValid) {
      return;
    }
    onChange(numericValue as Exclude<MuscleScore, null>);
  };
  return (
    <FormControl fullWidth size="small" disabled={disabled} error={error}>
      <Select
        value={value === null ? "" : String(value)}
        onChange={handleChange}
        displayEmpty
        aria-label={ariaLabel}
        renderValue={(selected) => {
          if (selected === "") {
            return (
              <Box component="span" sx={{ color: "#94a3b8" }}>
                Select score
              </Box>
            );
          }
          const numericValue = Number(selected);
          return String(numericValue);
        }}
        sx={{
          minHeight: 38,
          borderRadius: "7px",
          backgroundColor: "#ffffff",
          fontSize: AFP_FONT_SIZE.muscleDropdown,
          fontWeight: AFP_FONT_WEIGHT.muscleDropdown,
          "& .MuiSelect-select": {
            display: "flex",
            alignItems: "center",
            justifyContent: value === null ? "flex-start" : "center",
            textAlign: value === null ? "left" : "center",
            px: value === null ? "10px" : "30px !important",
            py: "7px",
            pr: "30px !important",
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
          },
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#b9c8d8",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#8ca6c1",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#2563eb",
          },
        }}
        MenuProps={{
          slotProps: {
            paper: {
              sx: {
                maxWidth: 430,
                "& .MuiMenuItem-root": {
                  whiteSpace: "normal",
                  fontSize: AFP_FONT_SIZE.muscleDropdownOption,
                  fontWeight: AFP_FONT_WEIGHT.muscleDropdownOption,
                  lineHeight: 1.4,
                  py: 1,
                },
              },
            },
          },
        }}
      >
        {MUSCLE_STRENGTH_OPTIONS.map((option) => (
          <MenuItem key={option.value} value={String(option.value)}>
            {`${option.value} | ${option.label}`}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
// ===== Merged source: ReflexBodyDiagram(2).tsx =====
export interface ReflexBodyDiagramProps {
  sx?: SxProps<Theme>;
  renderer?: "mui" | "svg";
}
const REFLEX_BODY_GEOMETRY = {
  centerX: 180,
  headCenterY: 80,
  headRadius: 58,
  shoulderY: 138,
  armRun: 120,
  armDrop: 100 / Math.sqrt(3), // 60° to torso; 120° elbow bend.
  torsoEndY: 350,
  thighRun: 120,
  thighDrop: 100 / Math.sqrt(3), // 120° knee bend with vertical lower leg.
  ankleY: 530,
  footLength: 25, // Perpendicular (90°) to the lower leg.
} as const;
const BODY_CENTER = REFLEX_BODY_GEOMETRY.centerX;
const SHOULDER_Y = REFLEX_BODY_GEOMETRY.shoulderY;
const ELBOW_Y = SHOULDER_Y + REFLEX_BODY_GEOMETRY.armDrop;
const KNEE_Y = REFLEX_BODY_GEOMETRY.torsoEndY + REFLEX_BODY_GEOMETRY.thighDrop;
export const REFLEX_ANCHORS = {
  biceps: {
    label: "Biceps",
    y: SHOULDER_Y + REFLEX_BODY_GEOMETRY.armDrop * 0.7,
    rightX: BODY_CENTER - REFLEX_BODY_GEOMETRY.armRun * 0.7,
    leftX: BODY_CENTER + REFLEX_BODY_GEOMETRY.armRun * 0.7,
    dropdownY: 105,
    connectorGap: 12,
  },
  brachioradialis: {
    label: "Brachioradialis",
    y: ELBOW_Y - 30,
    rightX: BODY_CENTER - REFLEX_BODY_GEOMETRY.armRun - 60,
    leftX: BODY_CENTER + REFLEX_BODY_GEOMETRY.armRun + 60,
    dropdownY: 220,
    connectorGap: 20,
  },
  triceps: {
    label: "Triceps",
    y: SHOULDER_Y + REFLEX_BODY_GEOMETRY.armDrop * 0.8,
    rightX: BODY_CENTER - REFLEX_BODY_GEOMETRY.armRun * 0.8,
    leftX: BODY_CENTER + REFLEX_BODY_GEOMETRY.armRun * 0.8,
    dropdownY: 277,
    connectorGap: 12,
  },
  patellar: {
    label: "Patellar",
    y: KNEE_Y,
    rightX: BODY_CENTER - REFLEX_BODY_GEOMETRY.thighRun,
    leftX: BODY_CENTER + REFLEX_BODY_GEOMETRY.thighRun,
    dropdownY: 390,
    connectorGap: 14,
  },
  achilles: {
    label: "Achilles",
    y: REFLEX_BODY_GEOMETRY.ankleY - 20,
    rightX: BODY_CENTER - REFLEX_BODY_GEOMETRY.thighRun,
    leftX: BODY_CENTER + REFLEX_BODY_GEOMETRY.thighRun,
    dropdownY: 480,
    connectorGap: 14,
  },
  plantar: {
    label: "Plantar",
    y: REFLEX_BODY_GEOMETRY.ankleY,
    rightX: BODY_CENTER - REFLEX_BODY_GEOMETRY.thighRun - 30,
    leftX: BODY_CENTER + REFLEX_BODY_GEOMETRY.thighRun + 30,
    dropdownY: 530,
    connectorGap: -5,
  },
} as const;
export const REFLEX_DIAGRAM_LAYOUT = {
  width: 371,
  height: 533.75,
  viewBoxWidth: 424,
  viewBoxMinX: -32,
  maxStageWidth: 500,
  controlWidth: 112,
  diagramTop: 0,
  stageHeight: 480,
  controlCenterOffset: 12.5,
} as const;
const BODY_LINES = [
  [BODY_CENTER, SHOULDER_Y, BODY_CENTER, REFLEX_BODY_GEOMETRY.torsoEndY],
  [BODY_CENTER, SHOULDER_Y, BODY_CENTER - REFLEX_BODY_GEOMETRY.armRun, ELBOW_Y],
  [
    BODY_CENTER - REFLEX_BODY_GEOMETRY.armRun,
    ELBOW_Y,
    BODY_CENTER - 2 * REFLEX_BODY_GEOMETRY.armRun,
    SHOULDER_Y,
  ],
  [BODY_CENTER, SHOULDER_Y, BODY_CENTER + REFLEX_BODY_GEOMETRY.armRun, ELBOW_Y],
  [
    BODY_CENTER + REFLEX_BODY_GEOMETRY.armRun,
    ELBOW_Y,
    BODY_CENTER + 2 * REFLEX_BODY_GEOMETRY.armRun,
    SHOULDER_Y,
  ],
  [
    BODY_CENTER,
    REFLEX_BODY_GEOMETRY.torsoEndY,
    BODY_CENTER - REFLEX_BODY_GEOMETRY.thighRun,
    KNEE_Y,
  ],
  [
    BODY_CENTER - REFLEX_BODY_GEOMETRY.thighRun,
    KNEE_Y,
    BODY_CENTER - REFLEX_BODY_GEOMETRY.thighRun,
    REFLEX_BODY_GEOMETRY.ankleY,
  ],
  [
    BODY_CENTER - REFLEX_BODY_GEOMETRY.thighRun,
    REFLEX_BODY_GEOMETRY.ankleY,
    BODY_CENTER -
      REFLEX_BODY_GEOMETRY.thighRun -
      REFLEX_BODY_GEOMETRY.footLength,
    REFLEX_BODY_GEOMETRY.ankleY,
  ],
  [
    BODY_CENTER,
    REFLEX_BODY_GEOMETRY.torsoEndY,
    BODY_CENTER + REFLEX_BODY_GEOMETRY.thighRun,
    KNEE_Y,
  ],
  [
    BODY_CENTER + REFLEX_BODY_GEOMETRY.thighRun,
    KNEE_Y,
    BODY_CENTER + REFLEX_BODY_GEOMETRY.thighRun,
    REFLEX_BODY_GEOMETRY.ankleY,
  ],
  [
    BODY_CENTER + REFLEX_BODY_GEOMETRY.thighRun,
    REFLEX_BODY_GEOMETRY.ankleY,
    BODY_CENTER +
      REFLEX_BODY_GEOMETRY.thighRun +
      REFLEX_BODY_GEOMETRY.footLength,
    REFLEX_BODY_GEOMETRY.ankleY,
  ],
] as const;
function ReflexBodyDiagram({
  sx = {},
  renderer = "mui",
}: ReflexBodyDiagramProps) {
  const uniqueId = useId();
  const titleId = `${uniqueId}-title`;
  const descriptionId = `${uniqueId}-description`;
  const contents = (
    <>
      <title id={titleId}>Infant reflex examination diagram</title>
      <desc id={descriptionId}>
        A single front-facing simplified infant body without a neck or hips,
        showing bilateral biceps, triceps, brachioradialis, patellar, Achilles,
        and plantar reflex sites. The patient's right is on the viewer's left.
      </desc>

      <circle
        cx={REFLEX_BODY_GEOMETRY.centerX}
        cy={REFLEX_BODY_GEOMETRY.headCenterY}
        r={REFLEX_BODY_GEOMETRY.headRadius}
        fill="none"
        stroke="#475569"
        strokeWidth="2"
      />

      {BODY_LINES.map(([x1, y1, x2, y2], index) => (
        <line
          key={index}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="#475569"
          strokeWidth="2"
        />
      ))}

      {Object.values(REFLEX_ANCHORS).map((site) => (
        <g key={site.label}>
          <line
            x1={
              site.rightX -
              site.connectorGap /
                (REFLEX_DIAGRAM_LAYOUT.width /
                  REFLEX_DIAGRAM_LAYOUT.viewBoxWidth)
            }
            y1={site.dropdownY}
            x2={site.rightX}
            y2={site.y}
            stroke="#8ba6c4"
            strokeWidth="1.5"
          />
          <line
            x1={site.leftX}
            y1={site.y}
            x2={
              site.leftX +
              site.connectorGap /
                (REFLEX_DIAGRAM_LAYOUT.width /
                  REFLEX_DIAGRAM_LAYOUT.viewBoxWidth)
            }
            y2={site.dropdownY}
            stroke="#8ba6c4"
            strokeWidth="1.5"
          />
          <circle
            cx={site.rightX}
            cy={site.y}
            r="4.5"
            fill="#2563eb"
            stroke="#ffffff"
            strokeWidth="1.5"
          >
            <title>Right {site.label} reflex site</title>
          </circle>
          <circle
            cx={site.leftX}
            cy={site.y}
            r="4.5"
            fill="#2563eb"
            stroke="#ffffff"
            strokeWidth="1.5"
          >
            <title>Left {site.label} reflex site</title>
          </circle>
        </g>
      ))}
    </>
  );
  const rootProps = {
    viewBox: `${REFLEX_DIAGRAM_LAYOUT.viewBoxMinX} 0 ${REFLEX_DIAGRAM_LAYOUT.viewBoxWidth} 610`,
    xmlns: "http://www.w3.org/2000/svg",
    role: "img" as const,
    "aria-labelledby": `${titleId} ${descriptionId}`,
  };
  if (renderer === "mui") {
    return (
      <Box
        component="svg"
        {...rootProps}
        sx={mergeAfpSx({ display: "block" }, sx)}
      >
        {contents}
      </Box>
    );
  }
  return (
    <Box component="svg" {...rootProps} sx={sx}>
      {contents}
    </Box>
  );
}
// ===== Merged source: ReflexSelect(2).tsx =====
interface ReflexScoreSelectProps {
  type: "score";
  value: ReflexScoreCode;
  onChange: (value: ReflexScoreCode) => void;
  ariaLabel: string;
  disabled?: boolean;
  errorMessage?: string;
  errorId?: string;
  connectedMobile?: boolean;
}
interface PlantarReflexSelectProps {
  type: "plantar";
  value: PlantarReflexValue;
  onChange: (value: PlantarReflexValue) => void;
  ariaLabel: string;
  disabled?: boolean;
  errorMessage?: string;
  errorId?: string;
  connectedMobile?: boolean;
}
type ReflexSelectProps = ReflexScoreSelectProps | PlantarReflexSelectProps;
function ReflexSelect(props: ReflexSelectProps) {
  const {
    type,
    value,
    ariaLabel,
    disabled = false,
    errorMessage = "",
    errorId,
    connectedMobile = false,
  } = props;
  const options =
    type === "score" ? REFLEX_SCORE_OPTIONS : PLANTAR_REFLEX_OPTIONS;
  const handleChange = (event: SelectChangeEvent<string>) => {
    const selected = event.target.value;
    if (type === "score") {
      const valid = REFLEX_SCORE_OPTIONS.some(
        (option) => option.value === selected,
      );
      if (valid) {
        props.onChange(selected as Exclude<ReflexScoreCode, null>);
      }
      return;
    }
    const valid = PLANTAR_REFLEX_OPTIONS.some(
      (option) => option.value === selected,
    );
    if (valid) {
      props.onChange(selected as Exclude<PlantarReflexValue, null>);
    }
  };
  // NEW: MUI v9 error state
  const hasError = Boolean(errorMessage);
  return (
    <FormControl
      fullWidth
      size="small"
      disabled={disabled}
      error={hasError}
      sx={{ width: connectedMobile ? "100%" : { xs: "60%", md: "100%" } }}
    >
      <Select
        value={value ?? ""}
        onChange={handleChange}
        displayEmpty
        aria-label={ariaLabel}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? errorId : undefined}
        renderValue={(selected) => {
          if (!selected) {
            return (
              <Box component="span" sx={{ color: "#475569" }}>
                {type === "score" ? "Reflex Score" : "Plantar Reflex"}
              </Box>
            );
          }
          const option = options.find((item) => item.value === selected);
          return type === "score" ? selected : (option?.label ?? selected);
        }}
        sx={{
          height: connectedMobile ? 36 : 25,
          borderRadius: "7px",
          backgroundColor: "#ffffff",
          fontSize: AFP_FONT_SIZE.reflexDropdown,
          fontWeight: AFP_FONT_WEIGHT.reflexDropdown,
          "& .MuiSelect-select": {
            display: "flex",
            alignItems: "center",
            justifyContent: value === null ? "flex-start" : "center",
            textAlign: value === null ? "left" : "center",
            ...(value !== null ? { pl: "18px !important" } : {}),
            py: "2px",
            pr: "18px !important",
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
          },
          "& .MuiSelect-icon": {
            fontSize: 15,
            right: 2,
          },
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#334155",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#334155",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#2563eb",
          },
          "&.Mui-error .MuiOutlinedInput-notchedOutline, &.Mui-error:hover .MuiOutlinedInput-notchedOutline, &.Mui-error.Mui-focused .MuiOutlinedInput-notchedOutline":
            {
              borderColor: "error.main",
            },
        }}
        MenuProps={{
          slotProps: {
            paper: {
              sx: {
                maxWidth: 220,
                "& .MuiMenuItem-root": {
                  whiteSpace: "normal",
                  fontSize: AFP_FONT_SIZE.reflexDropdownOption,
                  fontWeight: AFP_FONT_WEIGHT.reflexDropdownOption,
                  lineHeight: 1.4,
                },
              },
            },
          },
        }}
      >
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {type === "score"
              ? `${option.value} | ${option.label}`
              : option.label}
          </MenuItem>
        ))}
      </Select>

      {/* NEW: MUI v9 INLINE ERROR MESSAGE */}
      {hasError && (
        <FormHelperText
          id={errorId}
          role="alert"
          sx={{
            m: 0,
            mt: 0.5,
            fontSize: AFP_FONT_SIZE.reflexDropdownValidation,
            lineHeight: 1.3,
            whiteSpace: connectedMobile ? "normal" : "nowrap",
            ...(connectedMobile ? { overflowWrap: "anywhere" } : {}),
          }}
        >
          {errorMessage}
        </FormHelperText>
      )}
    </FormControl>
  );
}
// ===== Merged source: CheckboxField(4).tsx =====
interface CheckboxFieldProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}
function CheckboxField({
  label,
  checked,
  onChange,
  disabled = false,
}: CheckboxFieldProps) {
  return (
    <FormControlLabel
      disabled={disabled}
      control={
        <Checkbox
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          size="small"
          sx={{
            p: "4px",
            color: "#abc1da",
            "&.Mui-checked": {
              color: "#2563eb",
            },
            "& .MuiSvgIcon-root": {
              fontSize: 18,
            },
          }}
        />
      }
      label={label}
      sx={{
        m: 0,
        gap: "2px",
        alignItems: "center",
        "& .MuiFormControlLabel-label": {
          color: "#334155",
          fontSize: AFP_FONT_SIZE.checkboxLabel,
          lineHeight: 1.3,
        },
      }}
    />
  );
}
// ===== Merged source: DateField(4).tsx =====
interface DateFieldProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  noFuture?: boolean;
  placeholder?: string;
  ariaLabel: string;
  errorMessage?: string;
}
function getDateError(value: string, noFuture: boolean): string {
  if (!value.trim()) {
    return "";
  }
  if (!isValidDateFormat(value)) {
    return "Enter date in DD-MM-YYYY format.";
  }
  if (!isValidCalendarDate(value)) {
    return "Enter a valid calendar date.";
  }
  if (noFuture && isFutureDate(value)) {
    return "Future dates are not allowed.";
  }
  return "";
}
function getTodayAsNativeDate(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function DateField({
  value,
  onChange,
  disabled = false,
  noFuture = false,
  placeholder = "DD-MM-YYYY",
  ariaLabel,
  errorMessage = "",
}: DateFieldProps) {
  const inputId = useId();
  const nativeDateRef = useRef<HTMLInputElement>(null);
  const { attempted } = useAFPValidation();
  const localError = attempted ? getDateError(value, noFuture) : "";
  const error = errorMessage || localError;
  const handleTextChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };
  const handleNativeDateChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const nativeValue = event.target.value;
    if (!nativeValue) {
      return;
    }
    onChange(convertNativeDateToDisplay(nativeValue));
  };
  const openCalendar = () => {
    if (disabled || !nativeDateRef.current) {
      return;
    }
    try {
      nativeDateRef.current.showPicker();
    } catch {
      nativeDateRef.current.focus();
      nativeDateRef.current.click();
    }
  };
  return (
    <Box component="div" sx={mergeAfpSx(AFP_BOX_SIZING_SX, { width: "100%" })}>
      <TextField
        id={inputId}
        value={value}
        onChange={handleTextChange}
        disabled={disabled}
        error={Boolean(error)}
        helperText={errorMessage ? undefined : localError || undefined}
        placeholder={placeholder}
        aria-label={ariaLabel}
        autoComplete="off"
        fullWidth
        size="small"
        slotProps={{
          formHelperText: {
            role: "alert",
            sx: {
              ml: 0,
              mt: 0.5,
              fontSize: AFP_FONT_SIZE.dateHelperText,
              lineHeight: 1.5,
            },
          },
          htmlInput: {
            maxLength: 10,
            inputMode: "numeric",
          },
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  type="button"
                  onClick={openCalendar}
                  disabled={disabled}
                  aria-label={`Open calendar for ${ariaLabel}`}
                  edge="end"
                  size="small"
                >
                  <CalendarMonthOutlinedIcon
                    sx={{
                      fontSize: 18,
                    }}
                  />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
        sx={{
          maxWidth: {
            xs: "100%",
            sm: 190,
          },
          "& .MuiOutlinedInput-root": {
            minHeight: 38,
            borderRadius: "8px",
            backgroundColor: "#ffffff",
            "& fieldset": {
              borderColor: "#b9c8d8",
            },
            "&:hover fieldset": {
              borderColor: "#8ca6c1",
            },
            "&.Mui-focused fieldset": {
              borderColor: "#2563eb",
            },
            "&.Mui-error fieldset, &.Mui-error:hover fieldset, &.Mui-error.Mui-focused fieldset":
              {
                borderColor: "#d32f2f",
              },
          },
          "& input": {
            py: "8px",
            fontSize: AFP_FONT_SIZE.dateInput,
            fontWeight: AFP_FONT_WEIGHT.dateInput,
          },
          "& input::placeholder": {
            color: "#94a3b8",
            opacity: 1,
          },
        }}
      />

      <Box
        component="input"
        ref={nativeDateRef}
        type="date"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleNativeDateChange}
        max={noFuture ? getTodayAsNativeDate() : undefined}
        sx={{
          pointerEvents: "none",
          position: "absolute",
          height: "0px",
          width: "0px",
          opacity: 0,
        }}
      />
    </Box>
  );
}
// ===== Merged source: FieldError(4).tsx =====
interface FieldErrorProps {
  message?: string;
}
function FieldError({ message }: FieldErrorProps) {
  if (!message) {
    return null;
  }
  return (
    <Box
      component="p"
      role="alert"
      sx={mergeAfpSx(AFP_PARAGRAPH_RESET_SX, {
        marginTop: "4px",
        fontSize: AFP_FONT_SIZE.inlineFieldError,
        lineHeight: "16px",
        color: "#dc2626",
      })}
    >
      {message}
    </Box>
  );
}
// ===== Merged source: NumberField(1).tsx =====
export interface NumberFieldProps {
  value: number | null;
  onChange: (value: number | null) => void;
  ariaLabel: string;
  disabled?: boolean;
  errorMessage?: string;
  onTouched?: () => void;
  // NEW: MUI v9 error styling
  error?: boolean;
}
function NumberField({
  value,
  onChange,
  ariaLabel,
  disabled = false,
  errorMessage,
  onTouched,
  error = false,
}: NumberFieldProps) {
  const handleChange = (rawValue: string) => {
    if (rawValue === "") {
      onChange(null);
      return;
    }
    const parsed = Number(rawValue);
    if (Number.isInteger(parsed) && parsed >= 0) {
      onChange(parsed);
    }
  };
  return (
    <div>
      <TextField
        value={value ?? ""}
        onChange={(event) => handleChange(event.target.value)}
        onBlur={onTouched}
        disabled={disabled}
        type="number"
        size="small"
        aria-label={ariaLabel}
        error={error || Boolean(errorMessage)}
        slotProps={{
          htmlInput: {
            min: 0,
            step: 1,
          },
        }}
        sx={{
          width: {
            xs: "100%",
            sm: 140,
          },
          "& .MuiOutlinedInput-root": {
            minHeight: 38,
            borderRadius: "8px",
            backgroundColor: "#ffffff",
          },
          "& input": {
            py: "8px",
            fontSize: AFP_FONT_SIZE.numberInput,
            fontWeight: AFP_FONT_WEIGHT.numberInput,
          },
        }}
      />

      <FieldError message={errorMessage} />
    </div>
  );
}
// ===== Merged source: SelectField(1).tsx =====
export interface SelectFieldOption {
  value: string;
  label: string;
}
interface SelectFieldProps {
  value: string;
  options: SelectFieldOption[];
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  disabled?: boolean;
  error?: boolean;
  errorId?: string;
}
function SelectField({
  value,
  options,
  onChange,
  placeholder,
  ariaLabel,
  disabled = false,
  error = false,
  errorId,
}: SelectFieldProps) {
  const handleChange = (event: SelectChangeEvent<string>) => {
    onChange(event.target.value);
  };
  return (
    <FormControl fullWidth size="small" disabled={disabled} error={error}>
      <Select
        value={value}
        onChange={handleChange}
        displayEmpty
        aria-describedby={error ? errorId : undefined}
        inputProps={{
          "aria-label": ariaLabel,
          "aria-invalid": error || undefined,
        }}
        renderValue={(selected) => {
          if (!selected) {
            return (
              <Box component="span" sx={{ color: "#94a3b8" }}>
                {placeholder}
              </Box>
            );
          }
          const option = options.find((item) => item.value === selected);
          return option?.label ?? selected;
        }}
        sx={{
          minHeight: 38,
          borderRadius: "8px",
          backgroundColor: "#ffffff",
          fontSize: AFP_FONT_SIZE.standardDropdown,
          fontWeight: AFP_FONT_WEIGHT.standardDropdown,
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#b9c8d8",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#8ca6c1",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#2563eb",
          },
          "&.Mui-error .MuiOutlinedInput-notchedOutline, &.Mui-error:hover .MuiOutlinedInput-notchedOutline, &.Mui-error.Mui-focused .MuiOutlinedInput-notchedOutline":
            {
              borderColor: "error.main",
            },
          "& .MuiSelect-select": {
            py: "8px",
          },
        }}
      >
        <MenuItem value="" disabled>
          {placeholder}
        </MenuItem>

        {options.map((option) => (
          <MenuItem
            key={option.value}
            value={option.value}
            sx={AFP_DROPDOWN_OPTION_SX}
          >
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
// ===== Merged source: ToggleSwitch(4).tsx =====
interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  ariaLabel: string;
}
function ToggleSwitch({
  checked,
  onChange,
  disabled = false,
  ariaLabel,
}: ToggleSwitchProps) {
  return (
    <Switch
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      disabled={disabled}
      slotProps={{
        input: {
          "aria-label": ariaLabel,
        },
      }}
      size="small"
      sx={{
        width: 46,
        height: 26,
        p: 0,
        "& .MuiSwitch-switchBase": {
          p: "3px",
          transitionDuration: "180ms",
          "&.Mui-checked": {
            transform: "translateX(20px)",
            color: "#ffffff",
            "& + .MuiSwitch-track": {
              backgroundColor: "#2563eb",
              opacity: 1,
            },
          },
        },
        "& .MuiSwitch-thumb": {
          width: 20,
          height: 20,
          boxShadow: "0 1px 2px rgba(15, 23, 42, 0.2)",
        },
        "& .MuiSwitch-track": {
          borderRadius: 13,
          backgroundColor: "#b6c3d3",
          opacity: 1,
        },
      }}
    />
  );
}
// ===== Required-field indicators (UI-only; existing validators stay authoritative) =====
const AFP_REQUIRED_ALWAYS = new Set<string>([
  "signsSymptoms.feverWhenParalysisBegan",
  "signsSymptoms.musclePainWhenParalysisBegan",
  "signsSymptoms.paralysisAsymmetric",
  "signsSymptoms.paralysisMovedUpward",
  "signsSymptoms.sensationPresentAtParalysisSite",
  "signsSymptoms.childAtHealthFacility",
  "signsSymptoms.siteOfParalysis",
]);
function isAFPFieldRequired(fieldId: string, data: AFPFormData): boolean {
  if (fieldId.startsWith("clinicalInformation.")) return true;
  if (fieldId === "screeningDiagnosis") return false; // "if known"
  if (getAFPScreeningStatus(data.clinicalInformation) !== "eligible") {
    return false;
  }
  if (AFP_REQUIRED_ALWAYS.has(fieldId)) return true;
  if (fieldId.startsWith("clinicalExamination.")) return true;
  const signs = data.signsSymptoms;
  const vaccination = data.vaccinationHistory;
  const travel = data.travelHistory;
  // ORI is a separate form and is not part of AFP investigation state.
  switch (fieldId) {
    case "signsSymptoms.otherParalysisSite":
      return signs.siteOfParalysis.includes("other");
    case "signsSymptoms.healthFacility.otherFacilityName":
      return (
        signs.childAtHealthFacility === "yes" &&
        signs.healthFacility.selectedFacilityOption === AFP_OTHER_FACILITY_VALUE
      );
    case "vaccinationHistory.lastOpvDoseBeforeParalysisDate":
      return (
        vaccination.available &&
        ((vaccination.opvCampaignDoses.numberOfDoses ?? 0) > 0 ||
          (vaccination.opvRoutineDoses.numberOfDoses ?? 0) > 0)
      );
    case "vaccinationHistory.lastIpvDoseBeforeParalysisDate":
      return (
        vaccination.available && (vaccination.ipvDoses.numberOfDoses ?? 0) > 0
      );
    case "vaccinationHistory.opvAfterParalysisDate":
      return (
        vaccination.available && vaccination.opvGivenAfterParalysis === "yes"
      );
    case "travelHistory.notificationDate":
      return (
        travel.travelOutsideAreaLast30Days && travel.notifiedToConcernedDsfpSimo
      );
    case "previousHealthcareContacts.suspectedDiagnosis":
      return true;
    default:
      return (
        vaccination.available &&
        (/^vaccinationHistory\.(opvCampaignDoses|opvRoutineDoses|ipvDoses)\.(recordSource|numberOfDoses)$/.test(
          fieldId,
        ) ||
          fieldId === "vaccinationHistory.opvGivenAfterParalysis")
      );
  }
}
function isAFPORIFieldRequired(fieldId: string, data: AFPORIFormData): boolean {
  switch (fieldId) {
    case "additionalInformation.searchForAdditionalCases":
    case "additionalInformation.outbreakResponseImmunizationDone":
      return true;
    case "additionalInformation.numberOfAdditionalCases":
      return (
        data.searchForAdditionalCases === "yes" &&
        data.additionalCasesIdentified === "yes"
      );
    case "additionalInformation.numberOfChildrenVaccinated":
      return data.outbreakResponseImmunizationDone === "yes";
    case "additionalInformation.outbreakResponseExplanation":
      return data.outbreakResponseImmunizationDone === "no";
    default:
      return false;
  }
}
interface FieldLabelProps {
  children: ReactNode;
  fieldId: string;
  component?: "label" | "p" | "span";
  sx?: SxProps<Theme>;
  htmlFor?: string;
  required?: boolean;
}
function FieldLabel({
  children,
  fieldId,
  component = "label",
  sx,
  htmlFor,
  required,
}: FieldLabelProps) {
  const investigationContext = useContext(AFPFormContext);
  const oriContext = useContext(AFPORIFormContext);
  if (!investigationContext && !oriContext) {
    throw new Error("FieldLabel requires an investigation or ORI provider");
  }
  const showRequired =
    required ??
    (oriContext
      ? isAFPORIFieldRequired(fieldId, oriContext.data)
      : isAFPFieldRequired(fieldId, investigationContext!.data));
  const content = (
    <>
      {children}
      {showRequired && (
        <Box
          component="span"
          aria-hidden="true"
          sx={{ ml: "2px", color: "error.main" }}
        >
          *
        </Box>
      )}
    </>
  );
  if (component === "p") {
    return (
      <Box component="p" sx={sx}>
        {content}
      </Box>
    );
  }
  if (component === "span") {
    return (
      <Box component="span" sx={sx}>
        {content}
      </Box>
    );
  }
  return (
    <Box component="label" htmlFor={htmlFor} sx={sx}>
      {content}
    </Box>
  );
}
// ===== Merged source: ValidatedField(1).tsx =====
interface ValidatedFieldProps {
  fieldId: string;
  error?: string;
  children: ReactNode;
  sx?: SxProps<Theme>;
  showMessage?: boolean;
}
function ValidatedField({
  fieldId,
  error = "",
  children,
  sx = {},
  showMessage = true,
}: ValidatedFieldProps) {
  return (
    <Box
      component="div"
      data-afp-field={fieldId}
      role="group"
      aria-invalid={Boolean(error)}
      sx={mergeAfpSx(AFP_BOX_SIZING_SX, mergeAfpSx({ minWidth: "0px" }, sx))}
    >
      {children}
      {error && showMessage && (
        <FormHelperText
          id={`${fieldId}-error`}
          error
          role="alert"
          sx={{
            ml: 0,
            mt: -0.5,
            mb: 1.5,
            fontSize: AFP_FONT_SIZE.validatedFieldError,
            lineHeight: 1.5,
            whiteSpace: "nowrap",
          }}
        >
          {error}
        </FormHelperText>
      )}
    </Box>
  );
}
// ===== Merged source: YesNoField(4).tsx =====
interface YesNoFieldProps {
  value: YesNo;
  onChange: (value: YesNo) => void;
  disabled?: boolean;
  ariaLabel: string;
  error?: boolean;
  errorId?: string;
}
// Shared renderer for the three answer types. The original styling is retained per variant.
type AFPChoiceVariant = "yesNo" | "yesNoPending" | "yesNoUnknown";
interface AFPChoiceGroupProps<T extends string> {
  value: T | null;
  onChange: (value: T | null) => void;
  items: readonly {
    value: T;
    label: string;
  }[];
  disabled?: boolean;
  ariaLabel: string;
  error?: boolean;
  errorId?: string;
  variant: AFPChoiceVariant;
}
const AFP_CHOICE_ITEMS = {
  yesNo: [
    { value: "yes", label: "Yes" },
    { value: "no", label: "No" },
  ],
  yesNoPending: [
    { value: "yes", label: "Yes" },
    { value: "no", label: "No" },
    { value: "pending", label: "Pending" },
  ],
  yesNoUnknown: [
    { value: "yes", label: "Yes" },
    { value: "no", label: "No" },
    { value: "unknown", label: "Unknown" },
  ],
} as const;
function AFPChoiceGroup<T extends string>({
  value,
  onChange,
  items,
  disabled = false,
  ariaLabel,
  error = false,
  errorId,
  variant,
}: AFPChoiceGroupProps<T>) {
  const multi = variant !== "yesNo";
  const pending = variant === "yesNoPending";
  const fontSize = pending
    ? AFP_FONT_SIZE.yesNoPendingButton
    : multi
      ? AFP_FONT_SIZE.yesNoUnknownButton
      : AFP_FONT_SIZE.yesNoButton;
  const fontWeight = pending
    ? AFP_FONT_WEIGHT.yesNoPendingButton
    : multi
      ? AFP_FONT_WEIGHT.yesNoUnknownButton
      : AFP_FONT_WEIGHT.yesNoButton;
  const selectedWeight = pending
    ? AFP_FONT_WEIGHT.yesNoPendingButtonSelected
    : multi
      ? AFP_FONT_WEIGHT.yesNoUnknownButtonSelected
      : AFP_FONT_WEIGHT.yesNoButtonSelected;
  const selectedBg = pending ? "#dceaff" : "#eef5ff";
  const handleChange = (
    _event: MouseEvent<HTMLElement>,
    nextValue: T | null,
  ) => {
    if (nextValue !== null) onChange(nextValue);
  };
  return (
    <FormControl error={error} sx={{ m: 0, minWidth: 0 }}>
      <ToggleButtonGroup
        exclusive
        value={value}
        onChange={handleChange}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-invalid={error || undefined}
        aria-describedby={error ? errorId : undefined}
        size="small"
        sx={{
          ...(multi ? { display: "flex", flexWrap: "nowrap" } : {}),
          gap: "6px",
          "& .MuiToggleButtonGroup-grouped": {
            margin: 0,
            border: `1px solid ${error ? "#d32f2f" : "#cbdcf0"} !important`,
            borderRadius: "7px !important",
          },
          "& .MuiToggleButton-root": {
            minWidth: multi ? { xs: 52, sm: pending ? 58 : 54 } : 54,
            height: 34,
            px: multi ? { xs: 1, sm: 1.5 } : 1.5,
            ...(!pending ? { py: 0.5 } : {}),
            color: "#64748b",
            backgroundColor: "#ffffff",
            fontSize,
            fontWeight,
            lineHeight: 1,
            textTransform: "none",
            ...(multi ? { whiteSpace: "nowrap" } : {}),
            ...(!pending
              ? {
                  transition:
                    "background-color 120ms ease, border-color 120ms ease, color 120ms ease",
                }
              : {}),
            "&:hover": { backgroundColor: "#ffffff" },
            "&.Mui-selected": {
              color: "#0756c9",
              borderColor: "#216fed !important",
              backgroundColor: selectedBg,
              fontWeight: selectedWeight,
            },
            "&.Mui-selected:hover": { backgroundColor: selectedBg },
            ...(!pending
              ? {
                  "&.Mui-disabled": {
                    color: "#94a3b8",
                    backgroundColor: "#f8fafc",
                  },
                }
              : {}),
          },
        }}
      >
        {items.map(({ value: itemValue, label }) => (
          <ToggleButton key={itemValue} value={itemValue}>
            {label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </FormControl>
  );
}
function YesNoField(props: YesNoFieldProps) {
  return (
    <AFPChoiceGroup {...props} variant="yesNo" items={AFP_CHOICE_ITEMS.yesNo} />
  );
}
// ===== Merged source: YesNoPendingField(1).tsx =====
interface YesNoPendingFieldProps {
  value: YesNoPending;
  onChange: (value: YesNoPending) => void;
  disabled?: boolean;
  ariaLabel: string;
  // Optional validation properties
  error?: boolean;
  errorId?: string;
}
function YesNoPendingField(props: YesNoPendingFieldProps) {
  return (
    <AFPChoiceGroup
      {...props}
      variant="yesNoPending"
      items={AFP_CHOICE_ITEMS.yesNoPending}
    />
  );
}
// ===== Merged source: YesNoUnknownField(1).tsx =====
interface YesNoUnknownFieldProps {
  value: YesNoUnknown;
  onChange: (value: YesNoUnknown) => void;
  disabled?: boolean;
  ariaLabel: string;
  error?: boolean;
  errorId?: string;
}
function YesNoUnknownField(props: YesNoUnknownFieldProps) {
  return (
    <AFPChoiceGroup
      {...props}
      variant="yesNoUnknown"
      items={AFP_CHOICE_ITEMS.yesNoUnknown}
    />
  );
}
// The ORI page owns independent state; it never calls the AFP investigation API.
// Its submit control validates locally until an approved ORI backend is connected.
export function AFPORIStandalonePage() {
  const [oriData, setOriData] = useState<AFPORIFormData>(
    createInitialAFPAdditionalInformation,
  );
  // Local demo: record ID remains in memory until the page refreshes.
  const oriIdRef = useRef<string | null>(null);
  const lastSavedJsonRef = useRef<string | null>(null);
  const [savedOriId, setSavedOriId] = useState<string | null>(null);
  const [verification, setVerification] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const handleORISubmit = useCallback(async (payload: AFPORIFormData) => {
    // First successful save -> POST.
    // Subsequent saves -> PUT with the same record ID.
    const record = oriIdRef.current
      ? await updateORIRecord(oriIdRef.current, payload)
      : await createORIRecord(payload);
    oriIdRef.current = record.id;
    lastSavedJsonRef.current = stableAFPJson(payload);
    setSavedOriId(record.id);
    setVerification(null);
    return { id: record.id };
  }, []);
  const verifyORI = useCallback(async () => {
    const id = oriIdRef.current;
    if (!id || verifying) return;
    setVerifying(true);
    setVerification(null);
    try {
      const record = await getORIRecord<AFPORIFormData>(id);
      setVerification(
        stableAFPJson(record.data) === lastSavedJsonRef.current
          ? "Verified: saved ORI data matches the last successful submission."
          : "Mismatch: the stored ORI data differs from the last successful submission.",
      );
    } catch (error: unknown) {
      setVerification(
        error instanceof AFPApiError
          ? error.message
          : "Could not verify the ORI record.",
      );
    } finally {
      setVerifying(false);
    }
  }, [verifying]);
  return (
    <Box component="main" sx={AFP_PAGE_CONTAINER_SX}>
      <GlobalStyles styles={{ body: { margin: 0 } }} />
      <Box sx={{ marginBottom: "24px" }}>
        <Typography component="h1" sx={AFP_PAGE_TITLE_SX}>
          Outbreak response immunization (ORI)
        </Typography>
      </Box>

      <AFPORIFormProvider value={oriData} onChange={setOriData}>
        <AFPValidationProvider
          data={oriData}
          validate={validateAdditionalInformation}
          fullFormReady
          onSubmit={handleORISubmit}
        >
          <Box
            component="div"
            sx={mergeAfpSx(AFP_BOX_SIZING_SX, AFP_GLOBAL_FONT_RESET_SX)}
          >
            <AdditionalInformationSection />
            <AFPSubmitButton label="Submit ORI" />
          </Box>
        </AFPValidationProvider>
      </AFPORIFormProvider>

      {savedOriId && (
        <Box
          sx={{
            mt: 2,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <Typography sx={AFP_SAVED_RECORD_META_SX}>
            Local ORI record ID: {savedOriId}
          </Typography>

          <Button
            size="small"
            variant="outlined"
            disabled={verifying}
            onClick={() => {
              void verifyORI();
            }}
          >
            {verifying ? "Verifying..." : "Verify saved ORI (GET)"}
          </Button>

          {verification && (
            <Typography role="status" sx={{ fontSize: "0.8rem" }}>
              {verification}
            </Typography>
          )}
        </Box>
      )}

      <Paper
        variant="outlined"
        sx={{
          mt: 4,
          borderRadius: "12px",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderBottom: "1px solid #e2e8f0",
            backgroundColor: "#f8fafc",
          }}
        >
          <Typography component="h2" sx={AFP_DEVELOPMENT_TITLE_SX}>
            ORI Development State
          </Typography>

          <Typography sx={AFP_DEVELOPMENT_DESCRIPTION_SX}>
            Current ORI JSON preview. Submit sends these six fields to the
            independent local ORI API.
          </Typography>
        </Box>

        <Box component="pre" sx={AFP_JSON_PREVIEW_SX}>
          {JSON.stringify(oriData, null, 2)}
        </Box>
      </Paper>
    </Box>
  );
}
// Routes are separated without a new routing package. Vite's SPA fallback
// serves index.html for /ori in local development.
export default function AFPDemoPage() {
  return typeof window !== "undefined" &&
    /^\/ori\/?$/.test(window.location.pathname) ? (
    <AFPORIStandalonePage />
  ) : (
    <AFPInvestigationDemoPage />
  );
}
