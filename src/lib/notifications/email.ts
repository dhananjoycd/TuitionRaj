import "server-only";

export async function sendPasswordResetEmail(input: {
  toEmail: string;
  resetUrl: string;
}): Promise<{ delivered: boolean }> {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.EMAIL_FROM?.trim() || "TuitionRaj <no-reply@tuitionraj.com>";

  if (!resendApiKey) {
    return { delivered: false };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        from: fromEmail,
        to: [input.toEmail],
        subject: "TuitionRaj.com — পাসওয়ার্ড রিসেট লিংক",
        html: `<p>আপনার টিউটর অ্যাকাউন্টের পাসওয়ার্ড রিসেট করতে নিচের লিংকে ক্লিক করুন (৩০ মিনিটের মধ্যে ব্যবহার করুন):</p><p><a href="${input.resetUrl}">${input.resetUrl}</a></p><p>আপনি এই অনুরোধ না করে থাকলে ইমেইলটি উপেক্ষা করুন।</p>`,
      }),
    });
    return { delivered: response.ok };
  } catch {
    return { delivered: false };
  } finally {
    clearTimeout(timer);
  }
}
