export const sendWhatsapp = async (webhookUrl: string, payload: unknown) => {
  // TODO: Plug into WhatsApp provider
  console.log(`[whatsapp] webhook: ${webhookUrl}`, payload);
  return { success: true };
};

