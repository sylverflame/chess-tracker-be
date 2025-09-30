import z from "zod";

export const registerUserSchema = z.object({
  username: z.string().min(3).max(12),
  password: z.string().min(8).max(20),
});
