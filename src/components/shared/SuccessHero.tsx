import { Check } from "lucide-react";

export function SuccessHero() {
  return (
    <div className="flex h-[200px] items-center justify-center">
      <div className="grid size-[120px] place-items-center rounded-full bg-green-100">
        <Check size={64} className="text-green-600" />
      </div>
    </div>
  );
}
