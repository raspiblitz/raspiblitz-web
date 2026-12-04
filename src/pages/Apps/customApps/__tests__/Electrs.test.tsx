import userEvent from "@testing-library/user-event";
import type { JsonBodyType } from "msw";
import { render, screen } from "test-utils";
import { http, HttpResponse, server } from "@/testServer";
import Electrs from "../Electrs";

const mockStatusResponse = (body: JsonBodyType) =>
  server.use(http.get("/api/apps/status_advanced/electrs", () => HttpResponse.json(body)));

// Response of current blitz_api versions (AppStatus)
const appStatusResponse = {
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
};

describe("Electrs connection details", () => {
  it("shows the connection addresses from the current API response", async () => {
    const user = userEvent.setup();
    mockStatusResponse(appStatusResponse);

    render(<Electrs />);

    // Tab panels render after the tab collection, so wait for the panel content.
    expect(await screen.findByText("192.168.1.10:50002:s")).toBeInTheDocument();
    expect(screen.getByText("appInfo.electrs.connectionInfo")).toBeInTheDocument();
    expect(screen.getByText("v0.10.10")).toBeInTheDocument();
    expect(screen.queryByText("appInfo.electrs.initialSync")).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Tor" }));

    expect(await screen.findByText("electrsaddress.onion:50002:s")).toBeInTheDocument();
  });

  it("shows the initial sync message while the index is being built", async () => {
    mockStatusResponse({
      ...appStatusResponse,
      details: { initial_sync_done: false, info_sync: "Building Index 42% (please wait)" },
    });

    render(<Electrs />);

    expect(await screen.findByText("appInfo.electrs.initialSync")).toBeInTheDocument();
    expect(screen.queryByText("appInfo.electrs.connectionInfo")).not.toBeInTheDocument();
  });

  it("shows the Tor address as not available when Tor is off", async () => {
    const user = userEvent.setup();
    mockStatusResponse({ ...appStatusResponse, hidden_service: "" });

    render(<Electrs />);

    expect(await screen.findByText("192.168.1.10:50002:s")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Tor" }));

    expect(await screen.findByText("appInfo.electrs.not_available")).toBeInTheDocument();
    expect(screen.queryByText(/\.onion:50002:s/)).not.toBeInTheDocument();
  });

  it("still reads the flat response of older API versions", async () => {
    mockStatusResponse({
      version: "v0.10.2",
      localIP: "192.168.1.10",
      publicIP: "203.0.113.5",
      portTCP: "50001",
      portSSL: "50002",
      TORaddress: "electrsaddress.onion",
      initialSyncDone: true,
    });

    render(<Electrs />);

    expect(await screen.findByText("192.168.1.10:50002:s")).toBeInTheDocument();
    expect(screen.getByText("v0.10.2")).toBeInTheDocument();
  });
});

describe("Electrs error handling", () => {
  it("displays API errors instead of leaving the loading screen visible", async () => {
    server.use(
      http.get("/api/apps/status_advanced/electrs", () =>
        HttpResponse.json({ detail: "Electrs is unavailable" }, { status: 503 }),
      ),
    );

    render(<Electrs />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Electrs is unavailable");
    expect(screen.getByRole("button", { name: "navigation.back" })).toBeInTheDocument();
  });

  it("displays a connection error when the node cannot be reached", async () => {
    server.use(http.get("/api/apps/status_advanced/electrs", () => HttpResponse.error()));

    render(<Electrs />);

    expect(await screen.findByRole("alert")).toHaveTextContent("login.node_unreachable");
  });

  it("displays an error when the response is malformed", async () => {
    mockStatusResponse("not a status object");

    render(<Electrs />);

    expect(await screen.findByRole("alert")).toHaveTextContent("login.unexpected_error");
  });
});
