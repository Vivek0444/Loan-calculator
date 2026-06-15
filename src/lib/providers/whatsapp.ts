import "server-only";

export interface WhatsAppMessage {
  /** Masked mobile number, e.g. "+91 98XXXXXX10". Used for display/logging only. */
  to: string;
  body: string;
}

export interface WhatsAppSendResult {
  success: boolean;
  provider: "mock" | string;
}

/**
 * Mocked WhatsApp Business assistant. In a real deployment this would call
 * the WhatsApp Business API; here it logs the message to the server console
 * so the notification flow can be exercised end-to-end without a real
 * provider. The full mobile number is never available to this function -
 * only the masked number stored on the lead.
 */
export async function sendWhatsAppMessage(message: WhatsAppMessage): Promise<WhatsAppSendResult> {
  const provider = process.env.WHATSAPP_PROVIDER || "mock";

  if (provider === "mock") {
    console.info(`[mock WhatsApp] -> ${message.to}\n${message.body}`);
    return { success: true, provider: "mock" };
  }

  console.info(`[whatsapp:${provider}] -> ${message.to}\n${message.body}`);
  return { success: true, provider };
}
