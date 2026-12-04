import type { ElectrsAdvancedStatus } from "@/models/advanced-app-status";
import { isRecord } from "@/utils/guards";

function stringOrEmpty(value: unknown): string {
  if (typeof value === "string") return value;
  // blitz_api sends ports as strings, but accept numbers too.
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

/**
 * Normalizes the response of `GET /apps/status_advanced/electrs`.
 *
 * Since blitz_api 8ee5a49 (March 2025) the endpoint returns an `AppStatus`:
 * `local_ip`, `https_port`, `hidden_service` and `details.initial_sync_done`.
 * Older blitz_api versions returned flat keys (`localIP`, `portSSL`,
 * `TORaddress`, `initialSyncDone`); these are still read as a fallback.
 *
 * Returns null if the response is not an object.
 */
export function parseElectrsAdvancedStatus(
  value: unknown,
): ElectrsAdvancedStatus | null {
  if (!isRecord(value)) return null;

  const details = isRecord(value.details) ? value.details : {};

  return {
    version: stringOrEmpty(value.version),
    localIP: stringOrEmpty(value.local_ip) || stringOrEmpty(value.localIP),
    portSSL: stringOrEmpty(value.https_port) || stringOrEmpty(value.portSSL),
    TORaddress:
      stringOrEmpty(value.hidden_service) || stringOrEmpty(value.TORaddress),
    initialSyncDone:
      details.initial_sync_done === true || value.initialSyncDone === true,
  };
}
