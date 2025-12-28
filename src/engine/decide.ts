import { AppliedResult } from "./apply.js";

export interface DecisionResult extends AppliedResult {
  requiresHumanReview: boolean;
  reasoning: string;
  confidenceScore: number;
}

export function decide(
  result: AppliedResult
): DecisionResult {

  const { proposedCorrections, duplicate } = result;

  //
  // Duplicate invoices = HIGH RISK
  //
  if (duplicate) {
    return {
      ...result,
      requiresHumanReview: true,
      reasoning: "High risk — potential duplicate invoice",
      confidenceScore: 0.95
    };
  }

  //
  // Corrections exist
  //
  if (proposedCorrections.length > 0) {
    return {
      ...result,
      requiresHumanReview: true,
      reasoning: "Proposed corrections based on vendor memory",
      confidenceScore: 0.7
    };
  }

  //
  // Clean invoice
  //
  return {
    ...result,
    requiresHumanReview: false,
    reasoning: "No corrections needed",
    confidenceScore: 0.9
  };
}
