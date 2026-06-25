import { fail, messageFromUnknown, messageFromZodError, ok } from "@/lib/api-response";
import { getProducts } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { productCreateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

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

export async function GET() {
  try {
    const result = await getProducts();
    return ok(result.data);
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to load products"));
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = productCreateSchema.safeParse(body);

    if (!parsed.success) {
      return fail(messageFromZodError(parsed.error), 400, "VALIDATION_ERROR");
    }

    const product = await prisma.product.create({
      data: {
        name: parsed.data.name,
        category: parsed.data.category ?? null,
        keywords: parsed.data.keywords,
        shopeeUrl: parsed.data.shopeeUrl ?? null,
        affiliateUrl: parsed.data.affiliateUrl ?? null,
        affiliateNetwork: parsed.data.affiliateNetwork,
        price: parsed.data.price ?? null,
        estimatedRate: parsed.data.estimatedRate ?? null,
        note: parsed.data.note ?? null,
        isActive: parsed.data.isActive,
      },
    });

    return ok(toProductResponse(product), { status: 201 });
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to create product"));
  }
}
