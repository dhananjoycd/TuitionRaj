import "server-only";
import { getAreaLabel } from "@/lib/areas";

export interface PublicTuitionBroadcastPayload {
  id: string;
  referenceCode: string;
  area: string;
  classLevel: string;
  curriculum: string | null;
  subjects: string[];
  scheduleDays: string[];
  budgetRange: string | null;
}

/**
 * Broadcasts a newly published tuition opportunity to the official Telegram channel
 * using ONLY non-sensitive public fields. Never includes guardian phone, name, or address.
 * Delivery failures do not throw or interrupt core moderation state.
 */
export async function broadcastPublishedTuitionToTelegram(
  tuition: PublicTuitionBroadcastPayload,
): Promise<{ sent: boolean; skipped?: boolean }> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const channelId = process.env.TELEGRAM_CHANNEL_ID?.trim();

  if (!botToken || !channelId) {
    return { sent: false, skipped: true };
  }

  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://tuitionraj.com").replace(/\/+$/, "");
  const opportunityUrl = `${baseUrl}/opportunities/${tuition.id}`;

  const lines = [
    `📢 নতুন ভেরিফাইড টিউশন (${tuition.referenceCode})`,
    `📍 এলাকা: ${getAreaLabel(tuition.area)}`,
    `🎓 শ্রেণি: ${tuition.classLevel}${tuition.curriculum ? ` (${tuition.curriculum})` : ""}`,
    `📚 বিষয়: ${tuition.subjects.join(", ")}`,
    `🗓️ দিন: ${tuition.scheduleDays.join(", ")}`,
    `💰 সম্মানী: ${tuition.budgetRange || "আলোচনা সাপেক্ষে"}`,
    `👉 বিস্তারিত ও আবেদন: ${opportunityUrl}`,
  ];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        chat_id: channelId,
        text: lines.join("\n"),
        disable_web_page_preview: false,
      }),
    });

    if (!response.ok) {
      console.warn("[telegram-broadcast] delivery failed with status", response.status);
      return { sent: false };
    }
    return { sent: true };
  } catch {
    console.warn("[telegram-broadcast] network or timeout error");
    return { sent: false };
  } finally {
    clearTimeout(timer);
  }
}
