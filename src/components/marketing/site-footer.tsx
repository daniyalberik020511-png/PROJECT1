import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-muted-foreground">
        <p className="mb-4 max-w-2xl">
          <strong className="text-foreground">FoodMed AI</strong> provides nutritional
          guidance based on your health data. This is not a substitute for professional
          medical advice. Always consult your physician before making significant dietary
          changes, especially if you have serious health conditions or are on medications.
        </p>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span>© {new Date().getFullYear()} FoodMed AI. All rights reserved.</span>
          <div className="flex gap-4">
            <Link href="/pricing" className="hover:text-foreground">
              Pricing
            </Link>
            <Link href="/dietitians" className="hover:text-foreground">
              Dietitians
            </Link>
            <Link href="/signin" className="hover:text-foreground">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
