import { z } from "zod";

export const labExtractionSchema = z.object({
  glucose: z.number().nullable().optional(),
  hba1c: z.number().nullable().optional(),
  cholesterolTotal: z.number().nullable().optional(),
  cholesterolLDL: z.number().nullable().optional(),
  cholesterolHDL: z.number().nullable().optional(),
  triglycerides: z.number().nullable().optional(),
  creatinine: z.number().nullable().optional(),
  hemoglobin: z.number().nullable().optional(),
  ferritin: z.number().nullable().optional(),
  vitaminD: z.number().nullable().optional(),
  vitaminB12: z.number().nullable().optional(),
  tsh: z.number().nullable().optional(),
  insulin: z.number().nullable().optional(),
  testDate: z.string().nullable().optional(),
  analysis: z.string(),
});

export type LabExtraction = z.infer<typeof labExtractionSchema>;

export const LAB_METRICS = [
  { key: "glucose", label: "Glucose", unit: "mg/dL" },
  { key: "hba1c", label: "HbA1c", unit: "%" },
  { key: "cholesterolTotal", label: "Total Cholesterol", unit: "mg/dL" },
  { key: "cholesterolLDL", label: "LDL Cholesterol", unit: "mg/dL" },
  { key: "cholesterolHDL", label: "HDL Cholesterol", unit: "mg/dL" },
  { key: "triglycerides", label: "Triglycerides", unit: "mg/dL" },
  { key: "creatinine", label: "Creatinine", unit: "mg/dL" },
  { key: "hemoglobin", label: "Hemoglobin", unit: "g/dL" },
  { key: "ferritin", label: "Ferritin", unit: "ng/mL" },
  { key: "vitaminD", label: "Vitamin D", unit: "ng/mL" },
  { key: "vitaminB12", label: "Vitamin B12", unit: "pg/mL" },
  { key: "tsh", label: "TSH", unit: "mIU/L" },
  { key: "insulin", label: "Insulin", unit: "uIU/mL" },
] as const;
