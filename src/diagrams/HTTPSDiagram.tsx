import { defineDiagram } from "./shared/defineDiagram";
import type { DiagramArrowSpec, DiagramNodeSpec, DiagramStateConfig } from "./shared/types";

/**
 * "How HTTPS keeps your password secret on public Wi-Fi"
 * Story: without HTTPS the login crosses the café Wi-Fi as plain text -> the browser and server
 * swap public key-exchange values (in the open, past the attacker) -> the browser verifies the
 * server's certificate against a trusted CA -> each side derives the same session key, which never
 * crosses the network -> the password goes out encrypted and the attacker sees only random bytes.
 *
 * Main column (browser -> Wi-Fi -> server) at x=380; the CA and the two derived session keys sit
 * in a side column at x=820 so the keys visibly stay at the endpoints, away from the Wi-Fi.
 */

const NODES: Record<string, DiagramNodeSpec> = {
  browser: { icon: "browser", role: "client", label: "Your Browser", x: 380, y: 360 },
  browserKey: { icon: "key", role: "token", label: "Session key", subLabel: "never sent", x: 820, y: 360 },
  wifi: { icon: "wifi", role: "db", label: "Café Wi-Fi", subLabel: "attacker listening", x: 380, y: 760 },
  ca: { icon: "certificate", role: "server", label: "Trusted CA", subLabel: "signs certificates", x: 820, y: 760 },
  server: { icon: "bank", role: "server", label: "bank.com", x: 380, y: 1160 },
  serverKey: { icon: "key", role: "token", label: "Session key", subLabel: "never sent", x: 820, y: 1160 },
};

const ARROWS: Record<string, DiagramArrowSpec> = {
  browserToWifiPlain: { from: "browser", to: "wifi", label: "password=hunter2", labelOffsetX: 20 },
  wifiToServerPlain: { from: "wifi", to: "server", label: "plain text, readable", labelOffsetX: 20 },
  browserToWifiHello: { from: "browser", to: "wifi", label: "hello + public value", labelOffsetX: 20 },
  wifiToServerHello: { from: "wifi", to: "server", label: "hello + public value", labelOffsetX: 20 },
  serverToWifiHello: { from: "server", to: "wifi", label: "public value + certificate", labelOffsetX: 20 },
  wifiToBrowserHello: { from: "wifi", to: "browser", label: "public value + certificate", labelOffsetX: 20 },
  caToBrowser: { from: "ca", to: "browser", label: "signature checks out", labelOffsetX: 20 },
  browserDerivesKey: { from: "browser", to: "browserKey", label: "derive" },
  serverDerivesKey: { from: "server", to: "serverKey", label: "derive" },
  browserToWifiEncrypted: { from: "browser", to: "wifi", label: "8f3a91c7e0... (encrypted)", labelOffsetX: 20 },
  wifiToServerEncrypted: { from: "wifi", to: "server", label: "only bank.com can decrypt", labelOffsetX: 20 },
};

export const STATES: Record<string, DiagramStateConfig> = {
  idle: { nodes: [], arrows: [] },
  "plain-exposed": {
    nodes: ["browser", "wifi", "server"],
    arrows: ["browserToWifiPlain", "wifiToServerPlain"],
    nodeState: { browser: "active", wifi: "error", server: "idle" },
    arrowState: { browserToWifiPlain: "error", wifiToServerPlain: "error" },
  },
  "client-hello": {
    nodes: ["browser", "wifi", "server"],
    arrows: ["browserToWifiHello", "wifiToServerHello"],
    nodeState: { browser: "active", wifi: "idle", server: "idle" },
    arrowState: { browserToWifiHello: "active", wifiToServerHello: "active" },
  },
  "server-hello": {
    nodes: ["browser", "wifi", "server"],
    arrows: ["serverToWifiHello", "wifiToBrowserHello"],
    nodeState: { browser: "idle", wifi: "idle", server: "active" },
    arrowState: { serverToWifiHello: "active", wifiToBrowserHello: "active" },
  },
  "cert-check": {
    nodes: ["browser", "wifi", "server", "ca"],
    arrows: ["caToBrowser"],
    nodeState: { browser: "active", wifi: "idle", server: "success", ca: "success" },
    arrowState: { caToBrowser: "success" },
  },
  "shared-key": {
    nodes: ["browser", "wifi", "server", "browserKey", "serverKey"],
    arrows: ["browserDerivesKey", "serverDerivesKey"],
    nodeState: { browser: "success", wifi: "idle", server: "success", browserKey: "success", serverKey: "success" },
    arrowState: { browserDerivesKey: "success", serverDerivesKey: "success" },
  },
  "encrypted-login": {
    nodes: ["browser", "wifi", "server", "browserKey", "serverKey"],
    arrows: ["browserToWifiEncrypted", "wifiToServerEncrypted"],
    nodeState: { browser: "active", wifi: "idle", server: "success", browserKey: "success", serverKey: "success" },
    arrowState: { browserToWifiEncrypted: "success", wifiToServerEncrypted: "success" },
  },
  summary: {
    nodes: ["browser", "wifi", "server", "ca", "browserKey", "serverKey"],
    arrows: ["browserToWifiEncrypted", "wifiToServerEncrypted"],
    nodeState: {
      browser: "success",
      wifi: "idle",
      server: "success",
      ca: "success",
      browserKey: "success",
      serverKey: "success",
    },
    arrowState: { browserToWifiEncrypted: "success", wifiToServerEncrypted: "success" },
  },
};

export const HTTPSDiagram = defineDiagram(NODES, ARROWS, STATES);
