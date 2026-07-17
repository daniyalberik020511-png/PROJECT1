import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function requirePatient() {
  const session = await auth();
  if (!session?.user) redirect("/signin");
  if (session.user.role !== "PATIENT") redirect("/dietitian");

  const patient = await prisma.patient.findUnique({
    where: { userId: session.user.id },
  });
  if (!patient) redirect("/signin");

  return { session, patient };
}
