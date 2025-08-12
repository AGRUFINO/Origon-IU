"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ColorPickerProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  color?: string;
}

const ColorPicker = React.forwardRef<HTMLInputElement, ColorPickerProps>(
  ({ className, color, ...props }, ref) => {
    const [value, setValue] = React.useState(color || "#000000");
    
    React.useEffect(() => {
      if (color) {
        setValue(color);
      }
    }, [color]);

    return (
      <div className="relative">
        <input
          type="color"
          ref={ref}
          value={value}
          className={cn(
            "h-9 w-9 cursor-pointer appearance-none rounded-md border-2 border-transparent bg-transparent p-0 ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-sm [&::-webkit-color-swatch]:border-none",
            className
          )}
          {...props}
          onChange={(e) => {
            setValue(e.target.value);
            if (props.onChange) {
              props.onChange(e);
            }
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 rounded-md border border-input"
          style={{ backgroundColor: value }}
        />
      </div>
    );
  }
);
ColorPicker.displayName = "ColorPicker";

export { ColorPicker };
