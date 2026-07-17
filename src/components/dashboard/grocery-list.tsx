"use client";

import { useState, useTransition } from "react";
import toast from "react-hot-toast";
import { Printer } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type GroceryItem = {
  id: string;
  name: string;
  quantity: string;
  category: string;
  estimatedPrice: number | null;
  isChecked: boolean;
};

const CATEGORY_ORDER = [
  "proteins",
  "vegetables",
  "fruits",
  "dairy",
  "grains",
  "pantry",
  "other",
];

function categoryLabel(category: string) {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export function GroceryList({ planId, items }: { planId: string; items: GroceryItem[] }) {
  const [checkedState, setCheckedState] = useState<Record<string, boolean>>(
    Object.fromEntries(items.map((i) => [i.id, i.isChecked])),
  );
  const [, startTransition] = useTransition();

  const grouped = items.reduce<Record<string, GroceryItem[]>>((acc, item) => {
    (acc[item.category] ??= []).push(item);
    return acc;
  }, {});

  const categories = Object.keys(grouped).sort((a, b) => {
    const ai = CATEGORY_ORDER.indexOf(a);
    const bi = CATEGORY_ORDER.indexOf(b);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  const estimatedTotal = items.reduce((sum, i) => sum + (i.estimatedPrice ?? 0), 0);
  const checkedCount = Object.values(checkedState).filter(Boolean).length;

  function toggle(itemId: string, next: boolean) {
    setCheckedState((prev) => ({ ...prev, [itemId]: next }));
    startTransition(async () => {
      const res = await fetch(`/api/meal-plans/${planId}/grocery/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isChecked: next }),
      });
      if (!res.ok) {
        toast.error("Couldn't save that change");
        setCheckedState((prev) => ({ ...prev, [itemId]: !next }));
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm">
        <span>
          {checkedCount} of {items.length} items checked
        </span>
        <div className="flex items-center gap-3">
          <span className="font-medium">Est. total: ${estimatedTotal.toFixed(2)}</span>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer data-icon="inline-start" />
            Export / Print
          </Button>
        </div>
      </div>

      {categories.map((category) => (
        <Card key={category}>
          <CardHeader>
            <CardTitle className="text-base">{categoryLabel(category)}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            {grouped[category].map((item) => (
              <label
                key={item.id}
                className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-muted/50"
              >
                <Checkbox
                  checked={checkedState[item.id]}
                  onCheckedChange={(checked) => toggle(item.id, checked === true)}
                />
                <span
                  className={
                    checkedState[item.id]
                      ? "flex-1 text-muted-foreground line-through"
                      : "flex-1"
                  }
                >
                  {item.name}
                  <span className="ml-2 text-muted-foreground">{item.quantity}</span>
                </span>
                {item.estimatedPrice != null && (
                  <span className="text-muted-foreground">
                    ${item.estimatedPrice.toFixed(2)}
                  </span>
                )}
              </label>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
