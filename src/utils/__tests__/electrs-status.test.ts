import { parseElectrsAdvancedStatus } from "@/utils/electrs-status";

describe("parseElectrsAdvancedStatus", () => {
  it("reads the AppStatus response of current blitz_api versions", () => {
    expect(
      parseElectrsAdvancedStatus({
        id: "electrs",
        version: "v0.10.10",
        installed: true,
        configured: true,
        status: "online",
        local_ip: "192.168.1.10",
        http_port: "50001",
        https_port: "50002",
        hidden_service: "electrsaddress.onion",
        address: "203.0.113.5",
        details: { initial_sync_done: true, electrum_responding: "1" },
        error: null,
      }),
    ).toEqual({
      version: "v0.10.10",
      localIP: "192.168.1.10",
      portSSL: "50002",
      TORaddress: "electrsaddress.onion",
      initialSyncDone: true,
    });
  });

  it("reads the flat response of older blitz_api versions", () => {
    expect(
      parseElectrsAdvancedStatus({
        version: "v0.10.2",
        localIP: "192.168.1.10",
        publicIP: "203.0.113.5",
        portTCP: "50001",
        portSSL: "50002",
        TORaddress: "electrsaddress.onion",
        initialSyncDone: true,
      }),
    ).toEqual({
      version: "v0.10.2",
      localIP: "192.168.1.10",
      portSSL: "50002",
      TORaddress: "electrsaddress.onion",
      initialSyncDone: true,
    });
  });

  it("treats a missing or non-boolean sync flag as not synced", () => {
    expect(
      parseElectrsAdvancedStatus({
        id: "electrs",
        status: "offline",
        details: null,
      })?.initialSyncDone,
    ).toBe(false);
    expect(
      parseElectrsAdvancedStatus({ details: { initial_sync_done: "1" } })
        ?.initialSyncDone,
    ).toBe(false);
  });

  it("reads a numeric port", () => {
    expect(
      parseElectrsAdvancedStatus({
        local_ip: "192.168.1.10",
        https_port: 50002,
      })?.portSSL,
    ).toBe("50002");
  });

  it("returns empty strings for missing or unusable fields", () => {
    expect(
      parseElectrsAdvancedStatus({
        local_ip: null,
        https_port: Number.NaN,
        hidden_service: undefined,
      }),
    ).toEqual({
      version: "",
      localIP: "",
      portSSL: "",
      TORaddress: "",
      initialSyncDone: false,
    });
  });

  it("rejects responses that are not objects", () => {
    expect(parseElectrsAdvancedStatus(null)).toBeNull();
    expect(parseElectrsAdvancedStatus("electrs")).toBeNull();
    expect(parseElectrsAdvancedStatus([])).toBeNull();
  });
});
