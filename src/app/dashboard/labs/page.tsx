import { requirePatient } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { LabUploadForm } from "@/components/dashboard/lab-upload-form";
import { LabTrendChart } from "@/components/dashboard/lab-trend-chart";
import { LabHistoryList } from "@/components/dashboard/lab-history-list";

export default async function LabsPage() {
  const { patient } = await requirePatient();

  const labs = await prisma.labResult.findMany({
    where: { patientId: patient.id },
    orderBy: { testDate: "desc" },
  });

  const serialized = labs.map((lab) => ({ ...lab, testDate: lab.testDate.toISOString() }));

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Lab results</h1>
        <p className="text-muted-foreground">
          Lab result interpretation is AI-assisted and for informational purposes only. Your
          healthcare provider is the appropriate professional to interpret your results.
        </p>
      </div>
      <LabUploadForm />
      <LabTrendChart labs={serialized} />
      <div>
        <h2 className="mb-3 text-lg font-medium">History</h2>
        <LabHistoryList labs={serialized} />
      </div>
    </div>
  );
}
