import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  BankingInput,
  CreditInput,
  DocReadinessInput,
  EmploymentInput,
  FinancialsInput,
  ProfileInput,
  RequirementsInput,
} from "@/lib/validation/eligibility";

export const WIZARD_STEPS = [
  "lead",
  "requirements",
  "profile",
  "employment",
  "financials",
  "credit",
  "banking",
  "documents",
  "review",
] as const;

export type WizardStep = (typeof WIZARD_STEPS)[number];

export interface EligibilityWizardState {
  leadId: string | null;
  leadProfileId: string | null;
  fullName: string;
  maskedMobile: string | null;
  currentStep: WizardStep;
  requirements: Partial<RequirementsInput>;
  profile: Partial<ProfileInput>;
  employment: Partial<EmploymentInput>;
  financials: Partial<FinancialsInput>;
  credit: Partial<CreditInput>;
  banking: Partial<BankingInput>;
  docReadiness: Partial<DocReadinessInput>;
  resultId: string | null;
  setLead: (lead: { leadId: string; fullName: string; maskedMobile: string }) => void;
  setLeadProfileId: (id: string) => void;
  setResultId: (id: string) => void;
  goToStep: (step: WizardStep) => void;
  nextStep: () => void;
  prevStep: () => void;
  updateRequirements: (data: Partial<RequirementsInput>) => void;
  updateProfile: (data: Partial<ProfileInput>) => void;
  updateEmployment: (data: Partial<EmploymentInput>) => void;
  updateFinancials: (data: Partial<FinancialsInput>) => void;
  updateCredit: (data: Partial<CreditInput>) => void;
  updateBanking: (data: Partial<BankingInput>) => void;
  updateDocReadiness: (data: Partial<DocReadinessInput>) => void;
  reset: () => void;
}

const initialState: Omit<
  EligibilityWizardState,
  | "setLead"
  | "setLeadProfileId"
  | "setResultId"
  | "goToStep"
  | "nextStep"
  | "prevStep"
  | "updateRequirements"
  | "updateProfile"
  | "updateEmployment"
  | "updateFinancials"
  | "updateCredit"
  | "updateBanking"
  | "updateDocReadiness"
  | "reset"
> = {
  leadId: null,
  leadProfileId: null,
  fullName: "",
  maskedMobile: null,
  currentStep: "lead",
  requirements: {},
  profile: {},
  employment: {},
  financials: {},
  credit: {},
  banking: {},
  docReadiness: {},
  resultId: null,
};

export const useEligibilityStore = create<EligibilityWizardState>()(
  persist(
    (set, get) => ({
      ...initialState,
      setLead: ({ leadId, fullName, maskedMobile }) =>
        set({ leadId, fullName, maskedMobile }),
      setLeadProfileId: (id) => set({ leadProfileId: id }),
      setResultId: (id) => set({ resultId: id }),
      goToStep: (step) => set({ currentStep: step }),
      nextStep: () => {
        const index = WIZARD_STEPS.indexOf(get().currentStep);
        const next = WIZARD_STEPS[Math.min(index + 1, WIZARD_STEPS.length - 1)];
        set({ currentStep: next });
      },
      prevStep: () => {
        const index = WIZARD_STEPS.indexOf(get().currentStep);
        const prev = WIZARD_STEPS[Math.max(index - 1, 0)];
        set({ currentStep: prev });
      },
      updateRequirements: (data) =>
        set((state) => ({ requirements: { ...state.requirements, ...data } })),
      updateProfile: (data) => set((state) => ({ profile: { ...state.profile, ...data } })),
      updateEmployment: (data) =>
        set((state) => ({ employment: { ...state.employment, ...data } })),
      updateFinancials: (data) =>
        set((state) => ({ financials: { ...state.financials, ...data } })),
      updateCredit: (data) => set((state) => ({ credit: { ...state.credit, ...data } })),
      updateBanking: (data) => set((state) => ({ banking: { ...state.banking, ...data } })),
      updateDocReadiness: (data) =>
        set((state) => ({ docReadiness: { ...state.docReadiness, ...data } })),
      reset: () => set(initialState),
    }),
    {
      name: "loanpilot-eligibility-wizard",
    },
  ),
);
