import { defineDiagram } from "./shared/defineDiagram";
import type { DiagramArrowSpec, DiagramNodeSpec, DiagramStateConfig } from "./shared/types";

/**
 * "How does WhatsApp encryption work?" (Signal protocol)
 * Story: every message passes through WhatsApp's server -> each phone creates private keys that
 * never leave it -> only the public halves are uploaded -> the sender fetches the friend's public
 * keys -> both phones derive the same secret -> the server relays ciphertext -> the ratchet gives
 * every message a new key -> cloud backups are a separate setting.
 *
 * Phones sit on the outer columns with their keys beneath them and the server in the middle, so
 * the keys visibly stay on the phones' side. Everything ends by y=1115 to clear tall captions.
 */

const NODES: Record<string, DiagramNodeSpec> = {
  you: { icon: "phone", role: "client", label: "Your Phone", x: 220, y: 360 },
  friend: { icon: "phone", role: "client", label: "Friend's Phone", x: 860, y: 360 },
  server: { icon: "server", role: "server", label: "WhatsApp Server", x: 540, y: 700 },
  yourPrivate: { icon: "lock", role: "token", label: "Private keys", subLabel: "never leave phone", x: 220, y: 700 },
  friendPrivate: { icon: "lock", role: "token", label: "Private keys", subLabel: "never leave phone", x: 860, y: 700 },
  yourSecret: { icon: "key", role: "token", label: "Shared secret", subLabel: "never sent", x: 220, y: 1040 },
  friendSecret: { icon: "key", role: "token", label: "Shared secret", subLabel: "never sent", x: 860, y: 1040 },
  yourMessageKey: { icon: "loop", role: "token", label: "Message key", subLabel: "new every message", x: 220, y: 1040 },
  friendMessageKey: { icon: "loop", role: "token", label: "Message key", subLabel: "new every message", x: 860, y: 1040 },
  backup: { icon: "cloud", role: "db", label: "Cloud Backup", subLabel: "separate setting", x: 540, y: 1040 },
};

const ARROWS: Record<string, DiagramArrowSpec> = {
  youSend: { from: "you", to: "server", label: "your message" },
  serverDeliver: { from: "server", to: "friend", label: "your message" },
  youCreateKeys: { from: "you", to: "yourPrivate" },
  friendCreateKeys: { from: "friend", to: "friendPrivate" },
  youPublish: { from: "you", to: "server", label: "public keys" },
  friendPublish: { from: "friend", to: "server", label: "public keys" },
  serverToYouKeys: { from: "server", to: "you", label: "friend's public keys" },
  youDerive: { from: "yourPrivate", to: "yourSecret", label: "derive", labelOffsetX: 20 },
  friendDerive: { from: "friendPrivate", to: "friendSecret", label: "derive", labelOffsetX: 20 },
  youSendEncrypted: { from: "you", to: "server", label: "x9#kQ7@..." },
  serverDeliverEncrypted: { from: "server", to: "friend", label: "x9#kQ7@..." },
  youBackup: { from: "you", to: "backup" },
};

const ENCRYPTED = ["youSendEncrypted", "serverDeliverEncrypted"];
const ENCRYPTED_OK = { youSendEncrypted: "success", serverDeliverEncrypted: "success" } as const;

export const STATES: Record<string, DiagramStateConfig> = {
  idle: { nodes: [], arrows: [] },
  "through-server": {
    nodes: ["you", "server", "friend"],
    arrows: ["youSend", "serverDeliver"],
    nodeState: { you: "active", server: "active", friend: "active" },
  },
  "create-keys": {
    nodes: ["you", "server", "friend", "yourPrivate", "friendPrivate"],
    arrows: ["youCreateKeys", "friendCreateKeys"],
    nodeState: { yourPrivate: "active", friendPrivate: "active" },
  },
  "publish-keys": {
    nodes: ["you", "server", "friend", "yourPrivate", "friendPrivate"],
    arrows: ["youPublish", "friendPublish"],
    nodeState: { server: "active" },
  },
  "fetch-keys": {
    nodes: ["you", "server", "friend", "yourPrivate", "friendPrivate"],
    arrows: ["serverToYouKeys"],
    nodeState: { you: "active" },
  },
  "shared-secret": {
    nodes: ["you", "server", "friend", "yourPrivate", "friendPrivate", "yourSecret", "friendSecret"],
    arrows: ["youDerive", "friendDerive"],
    nodeState: { yourSecret: "success", friendSecret: "success" },
    arrowState: { youDerive: "success", friendDerive: "success" },
  },
  encrypted: {
    nodes: ["you", "server", "friend", "yourPrivate", "friendPrivate", "yourSecret", "friendSecret"],
    arrows: ENCRYPTED,
    nodeState: { you: "active", friend: "success", yourSecret: "success", friendSecret: "success" },
    arrowState: ENCRYPTED_OK,
  },
  ratchet: {
    nodes: ["you", "server", "friend", "yourPrivate", "friendPrivate", "yourMessageKey", "friendMessageKey"],
    arrows: ENCRYPTED,
    nodeState: { yourMessageKey: "active", friendMessageKey: "active" },
    arrowState: ENCRYPTED_OK,
  },
  backup: {
    nodes: ["you", "server", "friend", "backup"],
    arrows: ["youBackup"],
    nodeState: { you: "active", backup: "active" },
  },
  summary: {
    nodes: ["you", "server", "friend", "yourPrivate", "friendPrivate", "yourMessageKey", "friendMessageKey"],
    arrows: ENCRYPTED,
    nodeState: {
      you: "success",
      friend: "success",
      yourPrivate: "success",
      friendPrivate: "success",
      yourMessageKey: "success",
      friendMessageKey: "success",
    },
    arrowState: ENCRYPTED_OK,
  },
};

export const WhatsAppDiagram = defineDiagram(NODES, ARROWS, STATES);
