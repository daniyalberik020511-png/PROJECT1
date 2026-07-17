export const PLANS = [
  {
    id: "FREE",
    name: "Free",
    price: 0,
    tagline: "Try it out",
    features: [
      "1 AI meal plan per month",
      "Basic lab result tracking",
      "No dietitian access",
    ],
    cta: "Start for free",
    highlighted: false,
  },
  {
    id: "BASIC",
    name: "Basic",
    price: 49,
    tagline: "For ongoing self-management",
    features: [
      "Unlimited AI meal plans",
      "Grocery list generation",
      "Lab trend charts",
      "Email support",
    ],
    cta: "Get Basic",
    highlighted: true,
  },
  {
    id: "PREMIUM",
    name: "Premium",
    price: 99,
    tagline: "With dedicated dietitian support",
    features: [
      "Everything in Basic",
      "1 dietitian consultation / month",
      "Dietitian-reviewed meal plans",
      "Priority support",
    ],
    cta: "Get Premium",
    highlighted: false,
  },
] as const;
