import { fail, messageFromUnknown, ok } from "@/lib/api-response";
import { getDashboard } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await getDashboard();
    return ok(result.data);
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to load dashboard"));
  }
}
