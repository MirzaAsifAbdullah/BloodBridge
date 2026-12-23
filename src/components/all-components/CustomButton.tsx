"use client";

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CustomButtonProps = {
  text: string;
  href?: string;
  variant?:
    | "default"
    | "outline"
    | "secondary"
    | "ghost"
    | "destructive"
    | "link";
  size?: "default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
};

const CustomButton = ({
  text,
  href,
  variant = "default",
  size = "default",
  className = "",
  type = "button",
  disabled = false,
  onClick,
}: CustomButtonProps) => {
  // When a link is provided, style a Next.js Link with the shadcn button styles
  if (href) {
    return (
      <Link
        href={href}
        className={cn(buttonVariants({ variant, size }), className)}
      >
        {text}
      </Link>
    );
  }

  return (
    <Button
      type={type}
      variant={variant}
      size={size}
      className={className}
      disabled={disabled}
      onClick={onClick}
    >
      {text}
    </Button>
  );
};

export default CustomButton;
