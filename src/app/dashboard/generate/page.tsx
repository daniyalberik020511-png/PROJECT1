import { requirePatient } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { GenerateWizard } from "./generate-wizard";

export default async function GeneratePage() {
  const { patient } = await requirePatient();

  const [medicationCount, labCount] = await Promise.all([
    prisma.medication.count({ where: { patientId: patient.id, isActive: true } }),
    prisma.labResult.count({ where: { patientId: patient.id } }),
  ]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Generate a meal plan</h1>
        <p className="text-muted-foreground">
          FoodMed AI provides nutritional guidance based on your health data. This is not a
          substitute for professional medical advice. Always consult your physician before
          making significant dietary changes.
        </p>
      </div>
      <GenerateWizard
        patient={{
          conditions: patient.conditions,
          allergies: patient.allergies,
          dietPreferences: patient.dietPreferences,
          hasMedications: medicationCount > 0,
          hasLabResults: labCount > 0,
        }}
      />
    </div>
  );
}
