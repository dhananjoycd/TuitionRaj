"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireTutor } from "@/lib/require-tutor";
import { withdrawTutorApplicationTx } from "@/lib/wallet/applications";

export async function withdrawTutorApplication(formData: FormData) {
  const tutor = await requireTutor();
  const applicationId = String(formData.get("applicationId") ?? "");
  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(applicationId)) {
    redirect("/tutor/applications?feedback=invalid");
  }

  let resultCode = "withdrawn";
  try {
    await withdrawTutorApplicationTx({
      tutorUserId: tutor.id,
      applicationId,
    });
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (code === "WITHDRAWAL_LOCKED") {
      resultCode = "locked";
    } else {
      resultCode = "failed";
    }
  }

  revalidatePath("/tutor/applications");
  revalidatePath("/tutor/wallet");
  revalidatePath("/admin/applications");
  redirect(`/tutor/applications?feedback=${resultCode}`);
}
