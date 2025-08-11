import * as React from "react";
import { cn } from "@/lib/utils";

interface CustomInputProps extends React.ComponentProps<"input"> {
  type?: "text" | "email" | "phone" | "name" | "file" | string;
}

export function Input({
  className,
  type = "text",
  onChange,
  ...props
}: CustomInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // ✅ if it's a file input, just pass the event through
    if (type === "file") {
      onChange?.(e);
      return;
    }

    let value = e.target.value;

    if (type === "phone") {
      // allow digits, plus, minus
      value = value.replace(/[^0-9+\-]/g, "");
      if (value.length > 15) value = value.slice(0, 15);
    }

    if (type === "name") {
      // allow only letters and spaces
      value = value.replace(/[^a-zA-Z\s]/g, "");
      if (value.length > 20) value = value.slice(0, 20);
    }

    // For email, rely on browser validation with pattern

    // Build a synthetic event with updated value
    const syntheticEvent = {
      ...e,
      target: {
        ...e.target,
        value
      }
    } as React.ChangeEvent<HTMLInputElement>;

    onChange?.(syntheticEvent);
  };

  // email pattern
  const emailPattern =
    "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$";

  return (
    <input
      type={
        type === "phone" || type === "name"
          ? "text"
          : type // keep file/email/etc as-is
      }
      pattern={type === "email" ? emailPattern : undefined}
      data-slot="input"
      className={cn(
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      )}
      onChange={handleChange}
      {...props}
    />
  );
}
