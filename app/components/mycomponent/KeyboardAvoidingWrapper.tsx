import React from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, ViewProps } from 'react-native';

interface KeyboardAvoidingWrapperProps extends ViewProps {
  children: React.ReactNode;
  offset?: number;
}

/**
 * A reusable wrapper to handle keyboard overlapping issues across the app.
 * Works for both iOS and Android with appropriate behaviors.
 */
export const KeyboardAvoidingWrapper: React.FC<KeyboardAvoidingWrapperProps> = ({ 
  children, 
  style, 
  offset = 0,
  ...props 
}) => {
  return (
    <KeyboardAvoidingView
      style={[styles.container, style]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? offset : 0}
      {...props}
    >
      {children}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
