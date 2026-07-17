import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

function mockMeal(name: string, calories: number, recipe: string) {
  return {
    name,
    calories,
    proteinG: Math.round((calories * 0.25) / 4),
    carbsG: Math.round((calories * 0.45) / 4),
    fatG: Math.round((calories * 0.3) / 9),
    recipe,
    prepTimeMin: 15,
  };
}

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

async function main() {
  console.log("Seeding FoodMed AI database...");

  // ── Dietitians ──────────────────────────────────────────────
  const dietitianSeeds = [
    {
      email: "dr.chen@foodmed.ai",
      name: "Dr. Lisa Chen",
      bio: "Registered dietitian specializing in diabetes and metabolic health, with 12 years of clinical experience.",
      specializations: ["diabetes", "cardiovascular"],
      licenseNumber: "RD-10234",
      yearsExperience: 12,
      languages: ["en", "zh"],
      hourlyRate: 85,
    },
    {
      email: "dr.osei@foodmed.ai",
      name: "Dr. Kwame Osei",
      bio: "Oncology nutrition specialist helping patients maintain strength and manage side effects during treatment.",
      specializations: ["oncology", "ibd"],
      licenseNumber: "RD-88213",
      yearsExperience: 9,
      languages: ["en"],
      hourlyRate: 95,
    },
    {
      email: "dr.martinez@foodmed.ai",
      name: "Dr. Sofia Martinez",
      bio: "Women's health dietitian focused on PCOS, fertility nutrition, and sustainable weight management.",
      specializations: ["pcos", "cardiovascular"],
      licenseNumber: "RD-55021",
      yearsExperience: 7,
      languages: ["en", "es"],
      hourlyRate: 75,
    },
  ];

  const dietitians = [];
  for (const d of dietitianSeeds) {
    const user = await prisma.user.upsert({
      where: { email: d.email },
      update: {},
      create: { email: d.email, name: d.name, role: "DIETITIAN" },
    });
    const dietitian = await prisma.dietitian.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        bio: d.bio,
        specializations: d.specializations,
        licenseNumber: d.licenseNumber,
        yearsExperience: d.yearsExperience,
        languages: d.languages,
        hourlyRate: d.hourlyRate,
        isVerified: true,
        isAvailable: true,
        rating: 4.8,
        reviewCount: 24,
      },
    });
    await prisma.availableSlot.deleteMany({ where: { dietitianId: dietitian.id } });
    for (const dayOfWeek of [1, 3, 5]) {
      await prisma.availableSlot.create({
        data: { dietitianId: dietitian.id, dayOfWeek, startTime: "09:00", endTime: "17:00" },
      });
    }
    dietitians.push(dietitian);
    console.log(`  Dietitian: ${d.name}`);
  }

  // ── Patients ────────────────────────────────────────────────
  const patient1User = await prisma.user.upsert({
    where: { email: "maria.santos@example.com" },
    update: {},
    create: { email: "maria.santos@example.com", name: "Maria Santos", role: "PATIENT" },
  });
  const patient1 = await prisma.patient.upsert({
    where: { userId: patient1User.id },
    update: {},
    create: {
      userId: patient1User.id,
      dateOfBirth: new Date("1978-03-14"),
      gender: "FEMALE",
      heightCm: 165,
      weightKg: 78,
      conditions: ["diabetes_type2", "hypertension"],
      allergies: ["shellfish"],
      dietPreferences: ["low_carb"],
    },
  });

  const patient2User = await prisma.user.upsert({
    where: { email: "james.taylor@example.com" },
    update: {},
    create: { email: "james.taylor@example.com", name: "James Taylor", role: "PATIENT" },
  });
  const patient2 = await prisma.patient.upsert({
    where: { userId: patient2User.id },
    update: {},
    create: {
      userId: patient2User.id,
      dateOfBirth: new Date("1990-11-02"),
      gender: "MALE",
      heightCm: 180,
      weightKg: 84,
      conditions: ["cardiovascular"],
      allergies: [],
      dietPreferences: ["mediterranean"],
    },
  });
  console.log("  Patients: Maria Santos, James Taylor");

  // ── Medications ─────────────────────────────────────────────
  await prisma.medication.deleteMany({ where: { patientId: patient1.id } });
  await prisma.medication.createMany({
    data: [
      {
        patientId: patient1.id,
        name: "Metformin",
        dosage: "500mg",
        frequency: "Twice daily",
        isActive: true,
      },
      {
        patientId: patient1.id,
        name: "Lisinopril",
        dosage: "10mg",
        frequency: "Once daily",
        isActive: true,
      },
    ],
  });

  // ── Lab results (diabetic trend for Maria) ─────────────────
  await prisma.labResult.deleteMany({ where: { patientId: patient1.id } });
  const labDates = [-90, -60, -30].map((offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d;
  });
  const labValues = [
    { glucose: 165, hba1c: 8.1, cholesterolTotal: 220, cholesterolLDL: 145, cholesterolHDL: 42, triglycerides: 190 },
    { glucose: 148, hba1c: 7.4, cholesterolTotal: 205, cholesterolLDL: 130, cholesterolHDL: 44, triglycerides: 170 },
    { glucose: 132, hba1c: 6.9, cholesterolTotal: 195, cholesterolLDL: 118, cholesterolHDL: 46, triglycerides: 150 },
  ];
  for (let i = 0; i < labDates.length; i++) {
    await prisma.labResult.create({
      data: {
        patientId: patient1.id,
        testDate: labDates[i],
        ...labValues[i],
        aiAnalysis:
          "Glucose and HbA1c are trending down but remain above the target range for type 2 diabetes management. Continue current medication and dietary plan.",
      },
    });
  }
  console.log("  Lab results: 3 for Maria Santos (diabetic trend)");

  // ── Meal plan (7 days) for Maria ────────────────────────────
  await prisma.mealPlan.deleteMany({ where: { patientId: patient1.id } });
  const monday = new Date();
  monday.setDate(monday.getDate() - monday.getDay() + 1);
  monday.setHours(0, 0, 0, 0);

  await prisma.mealPlan.create({
    data: {
      patientId: patient1.id,
      weekStartDate: monday,
      status: "REVIEWED",
      totalCalories: 1700,
      totalProteinG: 100,
      totalCarbsG: 160,
      totalFatG: 58,
      aiImportantNotes:
        "This plan favors low-glycemic carbohydrates and consistent meal timing given the elevated glucose and HbA1c trend. Sodium is kept moderate for blood pressure management.",
      dietitianReview:
        "Reviewed and approved. Swapped Friday's dinner to reduce sodium slightly. Great adherence so far — keep up the consistent meal timing.",
      reviewedAt: new Date(),
      reviewedBy: dietitians[0].id,
      days: {
        create: DAY_NAMES.map((dayName, i) => ({
          dayNumber: i + 1,
          dayName,
          breakfast: mockMeal(
            "Vegetable Egg White Omelet",
            340,
            "Whisk egg whites with spinach, tomato, and onion. Cook in a non-stick pan and serve with a slice of whole-grain toast.",
          ),
          morningSnack: i % 2 === 0 ? mockMeal("Handful of Almonds", 160, "Portion 20g of raw unsalted almonds.") : undefined,
          lunch: mockMeal(
            "Grilled Chicken and Lentil Salad",
            480,
            "Grill a chicken breast, slice, and serve over mixed greens with lentils, cucumber, and olive oil vinaigrette.",
          ),
          afternoonSnack: mockMeal("Cottage Cheese with Berries", 140, "Combine low-fat cottage cheese with a handful of blueberries."),
          dinner: mockMeal(
            "Baked Cod with Steamed Broccoli",
            520,
            "Bake cod fillet with lemon and herbs. Serve with steamed broccoli and a small portion of brown rice.",
          ),
          totalCalories: 1700,
          totalProteinG: 100,
          totalCarbsG: 160,
          totalFatG: 58,
          waterLiters: 2.0,
          notes: i === 4 ? "Lower sodium dinner swapped in by your dietitian." : null,
        })),
      },
      groceryList: {
        create: [
          { name: "Egg whites", quantity: "12 count", category: "dairy", estimatedPrice: 4 },
          { name: "Spinach", quantity: "200g", category: "vegetables", estimatedPrice: 2.5 },
          { name: "Chicken breast", quantity: "1kg", category: "proteins", estimatedPrice: 8 },
          { name: "Lentils", quantity: "500g", category: "grains", estimatedPrice: 3 },
          { name: "Cod fillets", quantity: "700g", category: "proteins", estimatedPrice: 11 },
          { name: "Broccoli", quantity: "500g", category: "vegetables", estimatedPrice: 2.5 },
          { name: "Cottage cheese", quantity: "500g", category: "dairy", estimatedPrice: 4 },
          { name: "Blueberries", quantity: "300g", category: "fruits", estimatedPrice: 4.5 },
          { name: "Almonds", quantity: "200g", category: "pantry", estimatedPrice: 5 },
        ],
      },
    },
  });
  console.log("  Meal plan: 7-day reviewed plan for Maria Santos");

  // ── Subscriptions ───────────────────────────────────────────
  await prisma.subscription.upsert({
    where: { userId: patient1User.id },
    update: { plan: "PREMIUM" },
    create: { userId: patient1User.id, plan: "PREMIUM", status: "ACTIVE" },
  });
  await prisma.subscription.upsert({
    where: { userId: patient2User.id },
    update: { plan: "FREE" },
    create: { userId: patient2User.id, plan: "FREE", status: "ACTIVE" },
  });
  console.log("  Subscriptions: PREMIUM for Maria, FREE for James");

  // ── Booking ─────────────────────────────────────────────────
  await prisma.booking.deleteMany({ where: { patientId: patient1.id } });
  const nextTuesday = new Date();
  nextTuesday.setDate(nextTuesday.getDate() + ((9 - nextTuesday.getDay()) % 7 || 7));
  nextTuesday.setHours(14, 0, 0, 0);
  await prisma.booking.create({
    data: {
      patientId: patient1.id,
      dietitianId: dietitians[0].id,
      scheduledAt: nextTuesday,
      durationMin: 45,
      status: "CONFIRMED",
      meetingUrl: "https://meet.google.com/foodmed-demo",
      notes: "Follow-up on latest lab results and medication adjustment.",
    },
  });
  console.log("  Booking: Maria Santos with Dr. Lisa Chen");

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
