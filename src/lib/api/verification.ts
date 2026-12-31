import "server-only";

import { authed } from "../session";
import { api, apiOrNull } from "./http";

// The advocate's verification application (GET /applications/me; 404 = none yet) and the policy the submission must
// accept (GET /policies/current). The application's `documents` checklist is the source of truth for the upload UI.

export type ApplicationStatus = "draft" | "submitted" | "returned" | "approved" | "rejected";

export type ApplicationDocument = {
  key: string;
  label: string;
  requirement: "required" | "if_applicable" | "optional" | (string & {});
  provided: boolean;
  fileName?: string | null;
};

export type Application = {
  id: string;
  status: ApplicationStatus;
  fullName?: string | null;
  city?: string | null;
  cnic?: string | null;
  email?: string | null;
  barCouncil?: string | null;
  enrolmentYear?: number | null;
  seniority?: string | null;
  courtTier?: string | null;
  fee?: number | null;
  officeAddress?: string | null;
  area?: string | null;
  chamber?: string | null;
  bio?: string | null;
  primarySpecialization?: string | null;
  secondarySpecializations?: string[];
  documents: ApplicationDocument[];
  decisionReason?: string | null;
  submittedAt?: string | null;
  editable: boolean;
};

export type CurrentPolicy = { version: string; effectiveDate: string; url: string; documents: string[] };

export const getApplication = () => authed((token) => apiOrNull<Application>("/applications/me", { token }));

/** Public: the policy version the applicant must accept. */
export const getCurrentPolicy = () => api<CurrentPolicy>("/policies/current");
