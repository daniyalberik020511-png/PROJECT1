import { requirePatient } from "@/lib/session";
import { ProfileForm } from "./profile-form";

export default async function ProfilePage() {
  const { patient } = await requirePatient();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Health profile</h1>
        <p className="text-muted-foreground">
          This information shapes every AI-generated meal plan we build for you.
        </p>
      </div>
      <ProfileForm
        defaultValues={{
          dateOfBirth: patient.dateOfBirth
            ? patient.dateOfBirth.toISOString().slice(0, 10)
            : "",
          gender: patient.gender ?? undefined,
          heightCm: patient.heightCm ?? undefined,
          weightKg: patient.weightKg ?? undefined,
          conditions: patient.conditions,
          allergies: patient.allergies,
          dietPreferences: patient.dietPreferences,
        }}
      />
    </div>
  );
}
