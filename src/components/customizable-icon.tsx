import type { IconNode } from "@/lib/types";

interface CustomizableIconProps {
  icon: IconNode;
  size: number;
  strokeWidth: number;
  strokeColor: string;
  fillColor: string;
  className?: string;
}

export function CustomizableIcon({
  icon: Icon,
  size,
  strokeWidth,
  strokeColor,
  fillColor,
  className,
}: CustomizableIconProps) {
  return (
    <Icon
      size={size}
      strokeWidth={strokeWidth}
      stroke={strokeColor}
      fill={fillColor}
      className={className}
      aria-label="Customized Icon"
    />
  );
}
