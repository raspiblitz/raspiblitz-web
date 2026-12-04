/**
 * Electrs connection details shown on the Electrs page, normalized from the
 * `GET /apps/status_advanced/electrs` response by `parseElectrsAdvancedStatus`.
 */
export interface ElectrsAdvancedStatus {
  version: string;
  localIP: string;
  portSSL: string;
  TORaddress: string;
  initialSyncDone: boolean;
}
