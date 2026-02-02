import { Text, View } from 'react-native';
import { cn } from '../../lib/utils';
import React from 'react';

const Label = React.forwardRef<Text, React.ComponentProps<typeof Text> & { className?: string }>(
  ({ className, ...props }, ref) => (
  <Text
    ref={ref}
    className={cn(
      "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-foreground",
      className
    )}
    {...props}
  />
));
Label.displayName = "Label";

export { Label };
