import { resolveWhatsAppAccount } from "./accounts.js";
import {
  ToolAuthorizationError,
  resolveWhatsAppOutboundTarget,
  type OpenClawConfig,
} from "./runtime-api.js";

export function resolveAuthorizedWhatsAppOutboundTarget(params: {
  cfg: OpenClawConfig;
  chatJid: string;
  accountId?: string;
  actionLabel: string;
}): { to: string; accountId: string } {
  const account = resolveWhatsAppAccount({
    cfg: params.cfg,
    accountId: params.accountId,
  });
  // writeTo takes precedence over allowFrom for outbound target authorization.
  const outboundAllowFrom = account.writeTo ?? account.allowFrom ?? [];
  const resolution = resolveWhatsAppOutboundTarget({
    to: params.chatJid,
    allowFrom: outboundAllowFrom,
    mode: "implicit",
  });
  if (!resolution.ok) {
    throw new ToolAuthorizationError(
      `WhatsApp ${params.actionLabel} blocked: chatJid "${params.chatJid}" is not in the configured writeTo/allowFrom list for account "${account.accountId}".`,
    );
  }
  return { to: resolution.to, accountId: account.accountId };
}
