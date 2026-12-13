import "server-only";
import { ImageResponse } from "next/og";
import React from "react";
import { getAreaLabel } from "@/lib/areas";
import { getPrisma } from "@/lib/prisma";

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

async function renderTuitionPosterPng(tuition: PublicTuitionBroadcastPayload): Promise<Buffer | null> {
  try {
    const element = React.createElement(
      "div",
      {
        style: {
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #064e3b 0%, #047857 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        },
      },
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
        React.createElement("div", { style: { fontSize: 30, fontWeight: 800, color: "#d1fae5" } }, "TuitionRaj.com"),
        React.createElement(
          "div",
          {
            style: {
              background: "#ffffff",
              color: "#064e3b",
              padding: "10px 22px",
              borderRadius: 999,
              fontSize: 22,
              fontWeight: 800,
            },
          },
          tuition.referenceCode,
        ),
      ),
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 14 } },
        React.createElement(
          "div",
          { style: { fontSize: 50, fontWeight: 800 } },
          `${tuition.classLevel} • ${getAreaLabel(tuition.area)}`,
        ),
        React.createElement(
          "div",
          { style: { fontSize: 30, color: "#d1fae5" } },
          `Subjects: ${tuition.subjects.slice(0, 5).join(", ")}`,
        ),
        React.createElement(
          "div",
          { style: { fontSize: 28, color: "#fde68a", fontWeight: 700 } },
          `Salary: ${tuition.budgetRange || "Negotiable"}`,
        ),
      ),
      React.createElement(
        "div",
        { style: { fontSize: 22, color: "#a7f3d0" } },
        "Apply now at tuitionraj.com/opportunities",
      ),
    );

    const image = new ImageResponse(element, { width: 1200, height: 630 });
    const bytes = await image.arrayBuffer();
    return Buffer.from(bytes);
  } catch {
    return null;
  }
}

async function recordTelegramDelivery(input: {
  requestId: string;
  status: "SENT" | "FAILED";
  error?: string | null;
  messageId?: string | null;
}) {
  try {
    const prisma = getPrisma();
    await prisma.guardianRequest.update({
      where: { id: input.requestId },
      data: {
        telegramDeliveryStatus: input.status,
        telegramLastError: input.error ? input.error.slice(0, 240) : null,
        telegramAttemptedAt: new Date(),
        ...(input.messageId ? { telegramMessageId: input.messageId } : {}),
      },
    });
  } catch {
    // Do not throw if status update encounters transient error.
  }
}

/**
 * Broadcasts a published tuition opportunity to the official Telegram channel
 * with a dynamically rendered OG poster + post link using ONLY non-sensitive public fields.
 * Never includes guardian phone, name, or exact address.
 * Always persists telegramDeliveryStatus (SENT / FAILED) for Admin retry visibility.
 */
export async function broadcastPublishedTuitionToTelegram(
  tuition: PublicTuitionBroadcastPayload,
): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const channelId = process.env.TELEGRAM_CHANNEL_ID?.trim();

  if (!botToken || !channelId) {
    const error = "TELEGRAM_NOT_CONFIGURED";
    await recordTelegramDelivery({ requestId: tuition.id, status: "FAILED", error });
    return { sent: false, skipped: true, error };
  }

  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://tuitionraj.com").replace(/\/+$/, "");
  const opportunityUrl = `${baseUrl}/opportunities/${tuition.id}`;

  const caption = [
    `📢 নতুন ভেরিফাইড টিউশন (${tuition.referenceCode})`,
    `📍 এলাকা: ${getAreaLabel(tuition.area)}`,
    `🎓 শ্রেণি: ${tuition.classLevel}${tuition.curriculum ? ` (${tuition.curriculum})` : ""}`,
    `📚 বিষয়: ${tuition.subjects.join(", ")}`,
    `🗓️ দিন: ${tuition.scheduleDays.join(", ")}`,
    `💰 সম্মানী: ${tuition.budgetRange || "আলোচনা সাপেক্ষে"}`,
    `👉 বিস্তারিত ও আবেদন: ${opportunityUrl}`,
  ].join("\n");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const posterBuffer = await renderTuitionPosterPng(tuition);
    if (posterBuffer) {
      const form = new FormData();
      form.append("chat_id", channelId);
      form.append("caption", caption);
      form.append("photo", new Blob([new Uint8Array(posterBuffer)], { type: "image/png" }), `${tuition.referenceCode}.png`);

      const photoResponse = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
        method: "POST",
        signal: controller.signal,
        body: form,
      });

      if (photoResponse.ok) {
        const body = (await photoResponse.json().catch(() => null)) as { result?: { message_id?: number } } | null;
        await recordTelegramDelivery({
          requestId: tuition.id,
          status: "SENT",
          messageId: body?.result?.message_id ? String(body.result.message_id) : null,
        });
        return { sent: true };
      }
    }

    // Fallback to sendMessage if sendPhoto fails or poster rendering is unavailable.
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        chat_id: channelId,
        text: caption,
        disable_web_page_preview: false,
      }),
    });

    if (!response.ok) {
      const error = `TELEGRAM_HTTP_${response.status}`;
      await recordTelegramDelivery({ requestId: tuition.id, status: "FAILED", error });
      return { sent: false, error };
    }

    const body = (await response.json().catch(() => null)) as { result?: { message_id?: number } } | null;
    await recordTelegramDelivery({
      requestId: tuition.id,
      status: "SENT",
      messageId: body?.result?.message_id ? String(body.result.message_id) : null,
    });
    return { sent: true };
  } catch {
    const error = "TELEGRAM_NETWORK_OR_TIMEOUT";
    await recordTelegramDelivery({ requestId: tuition.id, status: "FAILED", error });
    return { sent: false, error };
  } finally {
    clearTimeout(timer);
  }
}
