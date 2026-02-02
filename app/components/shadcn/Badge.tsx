import { Text, View } from 'react-native';
import { cn } from '../../lib/utils';
import React from 'react';

export interface BadgeProps extends React.ComponentProps<typeof View> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline';
  className?: string;
}

const badgeVariants = {
  default: "bg-primary border-transparent",
  secondary: "bg-secondary border-transparent",
  destructive: "bg-destructive border-transparent",
  outline: "text-foreground",
};

const badgeTextVariants = {
  default: "text-primary-foreground",
  secondary: "text-secondary-foreground",
  destructive: "text-destructive-foreground",
  outline: "text-foreground",
};

function Badge({ className, variant = "default", children, ...props }: BadgeProps) {
  return (
    <View className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2", badgeVariants[variant], className)} {...props}>
      <Text className={cn(badgeTextVariants[variant])}>{children}</Text>
    </View>
  );
}

export { Badge, badgeVariants };
