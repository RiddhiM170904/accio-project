import { z } from "zod";

export const authSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72)
});

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) return res.status(400).json({ message: "Invalid request", issues: result.error.issues });
    req.body = result.data;
    return next();
  };
}

export const signupSchema = authSchema.extend({ name: z.string().trim().min(2).max(80) });
export const loginSchema = authSchema.omit({ name: true });
