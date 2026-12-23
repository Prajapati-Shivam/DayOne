import { z } from "zod";

export const demoFixtureSchema = z.object({
  title: z.string().min(1),
  role: z.literal("Software Developer"),
  durationMinutes: z.number().int().positive(),
});

export const demoFixture = demoFixtureSchema.parse({
  title: "Shipping rule review",
  role: "Software Developer",
  durationMinutes: 15,
});
