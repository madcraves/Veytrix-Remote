export type AiActionRisk = "read_only" | "low_risk" | "sensitive" | "destructive";
export type AiAction = "explain_diagnostic" | "collect_approved_diagnostics" | "clear_temporary_files" | "restart_application" | "install_software" | "change_security_setting" | "delete_user_data" | "run_arbitrary_command";
export interface AiActionRequest {
  action: AiAction;
  approvedByUser: boolean;
  approvedByPolicy: boolean;
  targetConsentActive: boolean;
  sessionId: string;
}
export type AiDecision =
  | { outcome: "allow"; risk: AiActionRisk; reason: string }
  | { outcome: "require_approval"; risk: AiActionRisk; reason: string }
  | { outcome: "deny"; risk: AiActionRisk; reason: string };
const ACTION_RISK: Record<AiAction, AiActionRisk> = {
  explain_diagnostic: "read_only",
  collect_approved_diagnostics: "low_risk",
  clear_temporary_files: "sensitive",
  restart_application: "sensitive",
  install_software: "sensitive",
  change_security_setting: "destructive",
  delete_user_data: "destructive",
  run_arbitrary_command: "destructive",
};
/** Pure policy primitive only; callers must enforce consent and scope again at the target endpoint. */
export function evaluateAiAction(request: AiActionRequest): AiDecision {
  const risk = ACTION_RISK[request.action];
  if (!request.sessionId.trim()) return { outcome: "deny", risk, reason: "A valid session context is required." };
  if (!request.targetConsentActive) return { outcome: "deny", risk, reason: "Target-side consent is not active." };
  if (risk === "read_only") return { outcome: "allow", risk, reason: "Read-only explanation does not change the target system." };
  if (risk === "low_risk") {
    if (!request.approvedByPolicy) return { outcome: "deny", risk, reason: "Organization policy does not allow this diagnostic action." };
    return { outcome: "allow", risk, reason: "The low-risk action is explicitly allowed by organization policy." };
  }
  if (risk === "sensitive") {
    if (!request.approvedByPolicy) return { outcome: "deny", risk, reason: "Organization policy does not allow this action." };
    if (!request.approvedByUser) return { outcome: "require_approval", risk, reason: "Explicit user approval is required before this action." };
    return { outcome: "allow", risk, reason: "Policy and explicit user approval are both present." };
  }
  return { outcome: "deny", risk, reason: "Destructive or unrestricted actions are not executable by the AI agent." };
}
