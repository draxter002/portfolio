"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { invalidateKnowledgeCache } from "./knowledge";

export async function triggerRevalidation() {
  try {
    // Invalidate in-memory knowledge prompt cache so chatbot reflects updates immediately
    invalidateKnowledgeCache();
    // Invalidate the "use cache" portfolio-data tag (getPortfolioData)
    revalidateTag("portfolio-data", "max");
    // Also revalidate landing page path for good measure
    revalidatePath("/", "layout");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Revalidation error:", error);
    return { success: false };
  }
}
