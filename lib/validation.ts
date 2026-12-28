import { z } from "zod";
import { STATES } from "./india";

// One schema, used on the checkout page (instant feedback) and in the server action (the real check).
export const shippingSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(80),
  email: z.string().trim().email("Enter a valid email address.").max(120),
  phone: z.string().trim().regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number."),
  address: z.string().trim().min(5, "Enter your street address.").max(200),
  city: z.string().trim().min(2, "Enter your city.").max(80),
  state: z.enum(STATES, { errorMap: () => ({ message: "Choose your state." }) }),
  zip: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a 6-digit PIN code."),
});
export type Shipping = z.infer<typeof shippingSchema>;

export const checkoutSchema = z.object({
  items: z.array(z.object({ id: z.string().min(1), qty: z.number().int().min(1).max(10) })).min(1, "Your cart is empty.").max(30),
  shipping: shippingSchema,
});
