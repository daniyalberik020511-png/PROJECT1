export const CONDITIONS = [
  { value: "diabetes_type1", label: "Type 1 diabetes" },
  { value: "diabetes_type2", label: "Type 2 diabetes" },
  { value: "hypertension", label: "Hypertension" },
  { value: "cardiovascular", label: "Cardiovascular disease" },
  { value: "pcos", label: "PCOS" },
  { value: "ibd", label: "IBD (Crohn's / colitis)" },
  { value: "ckd", label: "Chronic kidney disease" },
  { value: "celiac", label: "Celiac disease" },
  { value: "obesity", label: "Obesity" },
  { value: "thyroid", label: "Thyroid disorder" },
] as const;

export const DIET_PREFERENCES = [
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
  { value: "halal", label: "Halal" },
  { value: "kosher", label: "Kosher" },
  { value: "gluten_free", label: "Gluten-free" },
  { value: "dairy_free", label: "Dairy-free" },
  { value: "low_carb", label: "Low-carb" },
  { value: "mediterranean", label: "Mediterranean" },
] as const;
