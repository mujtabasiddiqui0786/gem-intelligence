export const sendEmail = async (to: string, subject: string, body: string) => {
  // TODO: Integrate with real mail provider
  console.log(`[mailer] To: ${to} Subject: ${subject} Body: ${body}`);
  return { success: true };
};

