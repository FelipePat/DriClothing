export type WebhookEventStatus = "RECEIVED" | "PROCESSED" | "IGNORED" | "FAILED";

export type IdempotencyDecision =
  | { action: "process" }
  | { action: "skip"; reason: "already_processed" | "already_received_inflight" };

export function decideWebhookProcessing(existingStatus: WebhookEventStatus | null): IdempotencyDecision {
  if (existingStatus === "PROCESSED") {
    return { action: "skip", reason: "already_processed" };
  }
  // RECEIVED pode indicar processamento em andamento; para segurança, só reprocessa se FAILED/IGNORED/null.
  if (existingStatus === "RECEIVED") {
    return { action: "skip", reason: "already_received_inflight" };
  }
  return { action: "process" };
}

export function buildWebhookEventKey(provider: string, eventId: string): string {
  return `${provider}:${eventId}`;
}
