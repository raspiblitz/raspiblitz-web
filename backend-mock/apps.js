const express = require("express");
const router = express.Router();
const util = require("./sse/util");
const { baseAppStatusData, createAppStateUpdateMessage } = require("./shared-data");

router.post("/install/:id", (req, res) => {
  console.info("call to /api/apps/install for app", req.params.id);
  // send information that btc-pay is currently installing
  util.sendSSE("install", {
    id: "rtl",
    mode: "on",
    result: "running",
    details: "",
  });
  setTimeout(() => {
    installApp();
  }, 5000);
  res.status(200).send();
});

router.post("/uninstall/:id", (req, res) => {
  console.info("call to /api/apps/uninstall for app", req.params.id);
  // TODO: Create the same example as install but with uninstall
  res.status(200).send();
});

router.get("/status", (req, res) => {
  console.info("call to /api/apps/status");
  const appStatusData = createAppStateUpdateMessage();
  res.status(200).json(appStatusData.message);
});

router.get("/status_advanced/electrs", (req, res) => {
  console.info("call to /api/apps/status_advanced/electrs");
  // Same shape and values as blitz_api's AppStatus for electrs on `blitz-v1.12`
  // (since blitz_api 8ee5a49). Its handler never sets installed, configured or
  // status, so they stay false/false/"offline" even while electrs is running,
  // as here. The page doesn't read them (the installed redirect uses the app
  // status list); it reads only version, local_ip, https_port, hidden_service
  // and details.initial_sync_done.
  res.status(200).json({
    id: "electrs",
    version: "v0.10.10",
    installed: false,
    configured: false,
    status: "offline",
    local_ip: "127.0.0.1",
    http_port: "50001",
    https_port: "50002",
    https_forced: null,
    https_self_signed: null,
    // not a real onion address
    hidden_service:
      "gr7l4dtesftz3t48p2nhbpzwhs5fm2t4fgnavh9v0tdvp80z2jzg5xw1@rzqwnilfge21ma7gr9v40zf7btz4u8rmz7353ua4vtl77yb328vqfl6369az0nv8.onion",
    address: "127.0.0.1",
    auth_method: null,
    details: {
      initial_sync_done: true,
      block_height: "0",
      blockheightPercent: "0",
      info_sync: "",
      electrum_responding: "1",
    },
    error: null,
  });
});

const installApp = () => {
  console.info("call to installApp");

  // inform Frontend that app finished installing
  util.sendSSE("install", {
    id: "rtl",
    mode: "on",
    result: "win",
    httpsForced: "0",
    httpsSelfsigned: "1",
    details: "OK",
  });

  util.sendSSE("app_state_update_message", {
    state: "success", 
    message: {
      data: [
        {
          id: "albyhub",
          version: "1.17.0",
          installed: false,
          configured: false,
          status: "offline",
          local_ip: null,
          http_port: null,
          https_port: null,
          https_forced: null,
          https_self_signed: null,
          hidden_service: null,
          address: null,
          auth_method: null,
          details: null,
          error: null
        },
        {
          id: "btcpayserver",
          version: "v2.2.1",
          installed: false,
          configured: false,
          status: "offline",
          local_ip: null,
          http_port: null,
          https_port: null,
          https_forced: null,
          https_self_signed: null,
          hidden_service: null,
          address: null,
          auth_method: null,
          details: null,
          error: null
        },
        {
          id: "btc-rpc-explorer",
          version: "",
          installed: false,
          configured: false,
          status: "offline",
          local_ip: null,
          http_port: null,
          https_port: null,
          https_forced: null,
          https_self_signed: null,
          hidden_service: null,
          address: null,
          auth_method: null,
          details: null,
          error: null
        },
        {
          id: "electrs",
          version: "v0.10.6",
          installed: true,
          configured: true,
          status: "online",
          local_ip: "192.168.178.104",
          http_port: null,
          https_port: null,
          https_forced: false,
          https_self_signed: false,
          hidden_service: null,
          address: "http://192.168.178.104:None",
          auth_method: "none",
          details: null,
          error: null
        },
        {
          id: "jam",
          version: "0.3.0",
          installed: false,
          configured: false,
          status: "offline",
          local_ip: null,
          http_port: null,
          https_port: null,
          https_forced: null,
          https_self_signed: null,
          hidden_service: null,
          address: null,
          auth_method: null,
          details: null,
          error: null
        },
        {
          id: "lnbits",
          version: "v1.0.0",
          installed: true,
          configured: false,
          status: "online",
          local_ip: "127.0.0.1",
          http_port: "5000",
          https_port: "5001",
          https_forced: true,
          https_self_signed: true,
          hidden_service: "abc.onion",
          address: "https://127.0.0.1:5001",
          auth_method: "/wallet?usr=abcde",
          details: null,
          error: null
        },
        {
          id: "mempool",
          version: "v3.2.1",
          installed: false,
          configured: false,
          status: "offline",
          local_ip: null,
          http_port: null,
          https_port: null,
          https_forced: null,
          https_self_signed: null,
          hidden_service: null,
          address: null,
          auth_method: null,
          details: null,
          error: null
        },
        {
          id: "rtl",
          version: "v0.15.2",
          installed: true,
          configured: true,
          status: "online",
          local_ip: "127.0.0.1",
          http_port: "3000",
          https_port: null,
          https_forced: false,
          https_self_signed: true,
          hidden_service: "abc.onion",
          address: "http://127.0.0.1:3000",
          auth_method: "password_b",
          details: null,
          error: null
        },
        {
          id: "thunderhub",
          version: "v0.13.31",
          installed: false,
          configured: false,
          status: "offline",
          local_ip: null,
          http_port: null,
          https_port: null,
          https_forced: null,
          https_self_signed: null,
          hidden_service: null,
          address: null,
          auth_method: null,
          details: null,
          error: null
        }
      ],
      errors: [],
      timestamp: Math.floor(Date.now() / 1000)
    }
  });
};
module.exports = router;
