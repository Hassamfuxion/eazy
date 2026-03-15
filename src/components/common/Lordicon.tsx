
"use client";

import { cn } from "@/lib/utils";
import React, { HTMLAttributes } from "react";

// Define the custom element type
declare global {
  namespace JSX {
    interface IntrinsicElements {
      "lord-icon": React.DetailedHTMLProps<
        HTMLAttributes<HTMLElement> & {
          src: string;
          trigger?: string;
          colors?: string;
          state?: string;
        },
        HTMLElement
      >;
    }
  }
}

type LordiconProps = {
  src: string;
  trigger?: string;
  colors?: string;
  state?: string;
  className?: string;
};

export const Lordicon: React.FC<LordiconProps> = ({
  src,
  trigger = "hover",
  colors,
  state,
  className,
}) => {
  return (
    <lord-icon
      src={src}
      trigger={trigger}
      colors={colors}
      state={state}
      className={cn(className)}
    />
  );
};
