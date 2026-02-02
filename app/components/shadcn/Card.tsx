import { View, Text } from 'react-native';
import { cn } from '../../lib/utils';
import React from 'react';

const Card = React.forwardRef<View, React.ComponentProps<typeof View> & { className?: string }>(
    ({ className, ...props }, ref) => (
  <View
    ref={ref}
    className={cn("rounded-xl border border-border bg-card text-card-foreground shadow", className)}
    {...props}
  />
));
Card.displayName = "Card";

const CardHeader = React.forwardRef<View, React.ComponentProps<typeof View> & { className?: string }>(({ className, ...props }, ref) => (
  <View ref={ref} className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
));
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<Text, React.ComponentProps<typeof Text> & { className?: string }>(({ className, ...props }, ref) => (
  <Text ref={ref} className={cn("font-semibold leading-none tracking-tight text-lg", className)} {...props} />
));
CardTitle.displayName = "CardTitle";

const CardContent = React.forwardRef<View, React.ComponentProps<typeof View> & { className?: string }>(({ className, ...props }, ref) => (
  <View ref={ref} className={cn("p-6 pt-0", className)} {...props} />
));
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<View, React.ComponentProps<typeof View> & { className?: string }>(({ className, ...props }, ref) => (
  <View ref={ref} className={cn("flex flex-row items-center p-6 pt-0", className)} {...props} />
));
CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardFooter, CardTitle, CardContent };
