import { cn } from "@/lib/utils";

export function Alert({ className, ...props }) {
  return (
    <div
      className={cn("rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-foreground", className)}
      role="alert"
      {...props}
    />
  );
}

export function AlertTitle({ className, ...props }) {
  return <h5 className={cn("mb-1 font-medium", className)} {...props} />;
}

export function AlertDescription({ className, ...props }) {
  return <div className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

