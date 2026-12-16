import { defineDiagram } from "./shared/defineDiagram";
import type { DiagramArrowSpec, DiagramNodeSpec, DiagramStateConfig } from "./shared/types";

/**
 * "What is a VPN actually doing? (the tunnel analogy)"
 * Story: without a VPN, the device's requests are readable by anyone on the
 * local network/ISP hop -> a VPN client encrypts packets on-device -> the
 * encrypted tunnel runs to a VPN server, which is the only party that can
 * decrypt it -> the VPN server forwards the real request to the destination
 * and relays the response back through the same encrypted tunnel.
 */

const NODES: Record<string, DiagramNodeSpec> = {
  device: { icon: "laptop", role: "client", label: "Your Device", x: 540, y: 380 },
  isp: { icon: "router", role: "db", label: "ISP / Wi-Fi", x: 540, y: 760 },
  vpnServer: { icon: "shield", role: "server", label: "VPN Server", x: 540, y: 1140 },
  destination: { icon: "bank", role: "token", label: "bank.com", x: 540, y: 1520 },
};

const ARROWS: Record<string, DiagramArrowSpec> = {
  deviceToIspPlain: { from: "device", to: "isp", label: "GET bank.com/login (plaintext)" },
  ispToDestDirect: { from: "isp", to: "destination", label: "forwarded as-is, visible to anyone" },
  deviceToIspEncrypted: { from: "device", to: "isp", label: "encrypted packet" },
  ispToVpn: { from: "isp", to: "vpnServer", label: "opaque bytes -> VPN server" },
  vpnToDest: { from: "vpnServer", to: "destination", label: "decrypted request" },
  destToVpn: { from: "destination", to: "vpnServer", label: "response", labelOffsetY: -28 },
  vpnToIspEncrypted: { from: "vpnServer", to: "isp", label: "re-encrypted response", labelOffsetY: 22 },
  ispToDeviceEncrypted: { from: "isp", to: "device", label: "encrypted response", labelOffsetY: -28 },
};

export const STATES: Record<string, DiagramStateConfig> = {
  idle: { nodes: [], arrows: [] },
  "no-vpn-exposed": {
    nodes: ["device", "isp", "destination"],
    arrows: ["deviceToIspPlain", "ispToDestDirect"],
    nodeState: { isp: "error", destination: "idle" },
    arrowState: { deviceToIspPlain: "error", ispToDestDirect: "error" },
  },
  "isp-sees-everything": {
    nodes: ["device", "isp", "destination"],
    arrows: ["deviceToIspPlain", "ispToDestDirect"],
    nodeState: { isp: "error", destination: "error" },
    arrowState: { deviceToIspPlain: "error", ispToDestDirect: "error" },
  },
  "device-encrypts": {
    nodes: ["device", "isp"],
    arrows: ["deviceToIspEncrypted"],
    nodeState: { device: "success" },
    arrowState: { deviceToIspEncrypted: "active" },
  },
  "encrypted-tunnel-to-vpn": {
    nodes: ["device", "isp", "vpnServer"],
    arrows: ["deviceToIspEncrypted", "ispToVpn"],
    nodeState: { device: "success", isp: "idle", vpnServer: "active" },
    arrowState: { deviceToIspEncrypted: "success", ispToVpn: "active" },
  },
  "vpn-decrypts-forwards": {
    nodes: ["device", "isp", "vpnServer", "destination"],
    arrows: ["ispToVpn", "vpnToDest"],
    nodeState: { isp: "idle", vpnServer: "success", destination: "active" },
    arrowState: { ispToVpn: "success", vpnToDest: "active" },
  },
  "response-returns-encrypted": {
    nodes: ["device", "isp", "vpnServer", "destination"],
    arrows: ["destToVpn", "vpnToIspEncrypted", "ispToDeviceEncrypted"],
    nodeState: { destination: "success", vpnServer: "active", isp: "idle", device: "active" },
    arrowState: { destToVpn: "success", vpnToIspEncrypted: "active", ispToDeviceEncrypted: "active" },
  },
  "tunnel-summary": {
    nodes: ["device", "isp", "vpnServer", "destination"],
    arrows: ["deviceToIspEncrypted", "ispToVpn", "vpnToDest"],
    nodeState: { device: "success", isp: "idle", vpnServer: "success", destination: "success" },
    arrowState: { deviceToIspEncrypted: "success", ispToVpn: "success", vpnToDest: "success" },
  },
};

export const VPNDiagram = defineDiagram(NODES, ARROWS, STATES);
