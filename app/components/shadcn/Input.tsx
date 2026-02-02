import { TextInput, View } from 'react-native';
import { cn } from '../../lib/utils';
import React from 'react';

export interface InputProps
  extends React.ComponentProps<typeof TextInput> {
    className?: string;
  }

export const Input = React.forwardRef<TextInput, InputProps>(
  ({ className, ...props }, ref) => {
    return (
      <TextInput
        ref={ref}
        className={cn(
          "flex h-12 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        placeholderTextColor="#999"
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
