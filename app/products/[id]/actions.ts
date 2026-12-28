"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";

export type ReviewState = { ok?: boolean; error?: string };

const schema = z.object({
  productId: z.string().min(1),
  author: z.string().trim().min(2, "Enter your name.").max(40),
  rating: z.coerce.number().int().min(1, "Choose a star rating.").max(5),
  comment: z.string().trim().min(5, "Write at least a few words.").max(500, "Keep the review under 500 characters."),
});

export async function addReview(_prev: ReviewState, fd: FormData): Promise<ReviewState> {
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { productId, author, rating, comment } = parsed.data;

  const done = await db.$transaction(async (tx) => {
    const p = await tx.product.findUnique({ where: { id: productId } });
    if (!p) return false;
    await tx.review.create({ data: { productId, author, rating, comment } });
    const count = p.reviewCount + 1;
    await tx.product.update({ where: { id: productId }, data: { reviewCount: count, rating: Math.round(((p.rating * p.reviewCount + rating) / count) * 10) / 10 } });
    return true;
  });
  if (!done) return { error: "This product no longer exists." };

  revalidatePath(`/products/${productId}`); // refresh the cached (ISR) product page right away
  return { ok: true };
}
