import { COMMON_ERROR_STATUSES } from "@orpc/server";

/** HTTP statuses for the contract's error codes (unknown codes default to 400). */
export const errorStatuses = {
  ...COMMON_ERROR_STATUSES,
  NO_WORKSPACE: 403,
};
