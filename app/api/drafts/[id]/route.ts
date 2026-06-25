import { fail, messageFromUnknown, messageFromZodError, ok } from "@/lib/api-response";
import { draftInclude, toDraftResponse } from "@/lib/draft-service";
import { prisma } from "@/lib/prisma";
import { draftUpdateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const draft = await prisma.generatedDraft.findUnique({
      where: {
        id,
      },
      include: draftInclude,
    });

    if (!draft) {
      return fail("Draft not found", 404, "NOT_FOUND");
    }

    return ok(toDraftResponse(draft));
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to load draft"));
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = draftUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return fail(messageFromZodError(parsed.error), 400, "VALIDATION_ERROR");
    }

    const existing = await prisma.generatedDraft.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        status: true,
        publishedAt: true,
      },
    });

    if (!existing) {
      return fail("Draft not found", 404, "NOT_FOUND");
    }

    const nextStatus =
      parsed.data.status ??
      (parsed.data.content !== undefined && existing.status === "draft" ? "edited" : undefined);
    let nextPublishedAt: Date | null | undefined;

    if (nextStatus === "published") {
      nextPublishedAt = existing.publishedAt ?? new Date();
    } else if (nextStatus !== undefined) {
      nextPublishedAt = null;
    }

    const draft = await prisma.generatedDraft.update({
      where: {
        id,
      },
      data: {
        ...(parsed.data.content !== undefined ? { content: parsed.data.content } : {}),
        ...(nextStatus !== undefined ? { status: nextStatus } : {}),
        ...(parsed.data.publishedUrl !== undefined
          ? { publishedUrl: parsed.data.publishedUrl }
          : {}),
        ...(nextPublishedAt !== undefined ? { publishedAt: nextPublishedAt } : {}),
      },
      include: draftInclude,
    });

    return ok(toDraftResponse(draft));
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to update draft"));
  }
}
