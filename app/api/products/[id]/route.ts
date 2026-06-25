import { fail, messageFromUnknown, messageFromZodError, ok } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { productUpdateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function toProductResponse(product: {
  id: string;
  name: string;
  category: string | null;
  keywords: unknown;
  shopeeUrl: string | null;
  affiliateUrl: string | null;
  affiliateNetwork: string;
  price: number | null;
  estimatedRate: number | null;
  note: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: product.id,
    name: product.name,
    category: product.category ?? "未分類",
    keywords: Array.isArray(product.keywords)
      ? product.keywords.filter((keyword): keyword is string => typeof keyword === "string")
      : [],
    shopeeUrl: product.shopeeUrl,
    affiliateUrl: product.affiliateUrl,
    affiliateNetwork: product.affiliateNetwork,
    price: product.price ?? 0,
    estimatedRate: product.estimatedRate ?? 0,
    note: product.note,
    isActive: product.isActive,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await prisma.product.findUnique({
      where: {
        id,
      },
    });

    if (!product) {
      return fail("Product not found", 404, "NOT_FOUND");
    }

    return ok(toProductResponse(product));
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to load product"));
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = productUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return fail(messageFromZodError(parsed.error), 400, "VALIDATION_ERROR");
    }

    const product = await prisma.product.update({
      where: {
        id,
      },
      data: {
        ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
        ...(parsed.data.category !== undefined ? { category: parsed.data.category } : {}),
        ...(parsed.data.keywords !== undefined ? { keywords: parsed.data.keywords } : {}),
        ...(parsed.data.shopeeUrl !== undefined ? { shopeeUrl: parsed.data.shopeeUrl } : {}),
        ...(parsed.data.affiliateUrl !== undefined
          ? { affiliateUrl: parsed.data.affiliateUrl }
          : {}),
        ...(parsed.data.affiliateNetwork !== undefined
          ? { affiliateNetwork: parsed.data.affiliateNetwork }
          : {}),
        ...(parsed.data.price !== undefined ? { price: parsed.data.price } : {}),
        ...(parsed.data.estimatedRate !== undefined
          ? { estimatedRate: parsed.data.estimatedRate }
          : {}),
        ...(parsed.data.note !== undefined ? { note: parsed.data.note } : {}),
        ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
      },
    });

    return ok(toProductResponse(product));
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to update product"));
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    await prisma.product.delete({
      where: {
        id,
      },
    });

    return ok({ id });
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to delete product"));
  }
}
