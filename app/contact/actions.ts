"use server";
import { z } from "zod";
import { db } from "@/lib/db";

export type ContactState = { ok?: boolean; error?: string };

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80),
  email: z.string().trim().email("Enter a valid email address.").max(120),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters).").max(2000),
});

export async function sendMessage(_prev: ContactState, fd: FormData): Promise<ContactState> {
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await db.contactMessage.create({ data: parsed.data });
  return { ok: true };
}
