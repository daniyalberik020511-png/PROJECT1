import { z } from "zod";

export const patientProfileSchema = z.object({
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  heightCm: z.number().min(50).max(272),
  weightKg: z.number().min(20).max(400),
  conditions: z.array(z.string()),
  allergies: z.array(z.string()),
  dietPreferences: z.array(z.string()),
});

export type PatientProfileInput = z.infer<typeof patientProfileSchema>;
