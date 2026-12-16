import { defineDiagram } from "./shared/defineDiagram";
import type { DiagramArrowSpec, DiagramNodeSpec, DiagramStateConfig } from "./shared/types";

/**
 * "How logout from all devices works" — stateless JWT variant.
 * Story: JWTs can't be deleted server-side, so the server bumps the user's
 * tokenVersion and adds it to a revocation blocklist -> Device A gets confirmed ->
 * Device B's still-valid-looking JWT fails the blocklist/tokenVersion check on its
 * next request.
 */

const NODES: Record<string, DiagramNodeSpec> = {
  client: { icon: "laptop", role: "client", label: "Client", subLabel: "Device A", x: 300, y: 480 },
  deviceB: { icon: "phone", role: "client", label: "Client", subLabel: "Device B (old JWT)", x: 780, y: 480 },
  server: { icon: "shield", role: "server", label: "Auth Server", x: 540, y: 940 },
  blocklist: { icon: "ban", role: "token", label: "Token Blocklist", x: 540, y: 1400 },
};

const ARROWS: Record<string, DiagramArrowSpec> = {
  clientToServer: { from: "client", to: "server", label: "POST /logout-all" },
  serverToBlocklist: { from: "server", to: "blocklist", label: "REVOKE tokenVersion(X)" },
  serverToClient: { from: "server", to: "client", label: "200 OK" },
  deviceBToServer: { from: "deviceB", to: "server", label: "GET /profile (old JWT)", labelOffsetY: -28 },
  serverToDeviceB: { from: "server", to: "deviceB", label: "401 token_revoked", labelOffsetY: 22 },
};

export const STATES: Record<string, DiagramStateConfig> = {
  idle: { nodes: [], arrows: [] },
  "client-sends-logout-request": {
    nodes: ["client", "server"],
    arrows: ["clientToServer"],
    nodeState: { client: "active" },
  },
  "server-revokes-token-version": {
    nodes: ["client", "server", "blocklist"],
    arrows: ["clientToServer", "serverToBlocklist"],
    nodeState: { blocklist: "active" },
  },
  "blocklist-updated": {
    nodes: ["client", "server", "blocklist"],
    arrows: ["clientToServer", "serverToBlocklist"],
    nodeState: { blocklist: "success" },
    arrowState: { serverToBlocklist: "success" },
  },
  "server-confirms-client": {
    nodes: ["client", "server", "blocklist"],
    arrows: ["serverToBlocklist", "serverToClient"],
    nodeState: { blocklist: "success", client: "success" },
    arrowState: { serverToBlocklist: "success", serverToClient: "success" },
  },
  "device-b-jwt-rejected": {
    nodes: ["client", "server", "blocklist", "deviceB"],
    arrows: ["serverToBlocklist", "deviceBToServer", "serverToDeviceB"],
    nodeState: { blocklist: "success", client: "success", deviceB: "error" },
    arrowState: { serverToBlocklist: "success", deviceBToServer: "idle", serverToDeviceB: "error" },
  },
};

export const JWTDiagram = defineDiagram(NODES, ARROWS, STATES);
