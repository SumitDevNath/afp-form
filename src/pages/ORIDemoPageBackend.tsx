import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useRef,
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
  Switch,
  ToggleButton,
  ToggleButtonGroup,
  Alert,
  GlobalStyles,
} from "@mui/material";

import { AFPApiError, stableAFPJson } from "./afpApi";

import { createORIRecord, getORIRecord, updateORIRecord } from "./oriApi";

import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";

import VaccinesOutlinedIcon from "@mui/icons-material/VaccinesOutlined";

import type { SxProps, Theme } from "@mui/material/styles";

function mergeAfpSx(...parts: SxProps<Theme>[]): SxProps<Theme> {
  return parts.flatMap((part) =>
    Array.isArray(part) ? part : [part],
  ) as SxProps<Theme>;
}

const AFP_BOX_SIZING_SX: SxProps<Theme> = { boxSizing: "border-box" };

const AFP_HEADING_RESET_SX: SxProps<Theme> = {
  margin: 0,
  fontSize: "inherit",
  fontWeight: "inherit",
};

const AFP_PARAGRAPH_RESET_SX: SxProps<Theme> = { margin: 0 };

const AFP_HEADING_ICON_SX: SxProps<Theme> = {
  display: "inline-flex",
  alignItems: "center",
  verticalAlign: "middle",
  marginRight: "8px",
  lineHeight: 1,
  color: "#1752a0",
  "& .MuiSvgIcon-root": { fontSize: "20px" },
};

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

function AFPPlainSectionHeader({
  title,
  sx = AFP_SECTION_HEADER_SX,
  icon,
}: {
  title: string;
  sx?: SxProps<Theme>;
  icon?: ReactNode;
}) {
  return (
    <Box component="div" sx={mergeAfpSx(AFP_BOX_SIZING_SX, sx)}>
      <Box
        component="h2"
        sx={mergeAfpSx(AFP_HEADING_RESET_SX, AFP_SECTION_TITLE_SX)}
      >
        {icon && (
          <Box component="span" aria-hidden="true" sx={AFP_HEADING_ICON_SX}>
            {icon}
          </Box>
        )}
        {title}
      </Box>
    </Box>
  );
}

export type YesNo = "yes" | "no" | null;

export type YesNoPending = "yes" | "no" | "pending" | null;

export interface AFPAdditionalInformation {
  searchForAdditionalCases: YesNoPending;
  additionalCasesIdentified: YesNo;
  numberOfAdditionalCases: number | null;
  outbreakResponseImmunizationDone: YesNoPending;
  numberOfChildrenVaccinated: number | null;
  outbreakResponseExplanation: string;
}

export type AFPORIFormData = AFPAdditionalInformation;

export const createInitialAFPAdditionalInformation =
  (): AFPAdditionalInformation => ({
    searchForAdditionalCases: null,
    additionalCasesIdentified: null,
    numberOfAdditionalCases: null,
    outbreakResponseImmunizationDone: null,
    numberOfChildrenVaccinated: null,
    outbreakResponseExplanation: "",
  });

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

function AFPSubmitButton({
  label = "Submit Form",
}: {
  label?: string;
} = {}) {
  const oriContext = useContext(AFPORIFormContext);
  const readOnly = oriContext?.readOnly ?? false;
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
        icon={<VaccinesOutlinedIcon />}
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
  const oriContext = useContext(AFPORIFormContext);
  if (!oriContext) {
    throw new Error("FieldLabel requires an ORI provider");
  }
  const showRequired =
    required ?? isAFPORIFieldRequired(fieldId, oriContext.data);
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
          <Box component="span" aria-hidden="true" sx={AFP_HEADING_ICON_SX}>
            <VaccinesOutlinedIcon />
          </Box>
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

export default AFPORIStandalonePage;
