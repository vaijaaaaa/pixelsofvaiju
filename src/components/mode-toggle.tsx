import { ThemeButton } from "@/components/theme-button";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MoonIcon, SunIcon } from "@radix-ui/react-icons";

/** Icons and classes come from the server; only the click runs in the browser. */
export function ModeToggle() {
  return (
    <ThemeButton
      className={cn(
        buttonVariants({ variant: "ghost", size: "icon" }),
        "size-8 rounded-md text-muted-foreground",
      )}
    >
      <SunIcon className="size-4 dark:hidden" />
      <MoonIcon className="hidden size-4 dark:block" />
    </ThemeButton>
  );
}
