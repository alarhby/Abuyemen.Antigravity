import React, { useRef, useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';

interface OTPInputProps {
  length: number;
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
}

export const OTPInput: React.FC<OTPInputProps> = ({ length, value, onChange, error }) => {
  const inputRef = useRef<TextInput>(null);
  const [isFocused, setIsFocused] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handlePress = () => {
    inputRef.current?.focus();
  };

  return (
    <View style={styles.container}>
      <TextInput
        ref={inputRef}
        autoFocus={true}
        style={styles.hiddenInput}
        value={value}
        onChangeText={(text) => {
          // Allow only numeric input
          const numericValue = text.replace(/[^0-9]/g, '');
          if (numericValue.length <= length) {
            onChange(numericValue);
          }
        }}
        keyboardType="number-pad"
        maxLength={length}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        textContentType="oneTimeCode" // iOS Auto-fill support
      />
      <TouchableOpacity 
        style={styles.slotsContainer} 
        onPress={handlePress}
        activeOpacity={1}
      >
        {Array.from({ length }).map((_, index) => {
          const char = value[index] || '';
          const isSlotFocused = isFocused && index === value.length;
          // If value is full, keep last slot focused-looking if focused? Or just highlighted?
          // Usually just highlight the generic container or specific slot.
          
          return (
            <View 
              key={index} 
              style={[
                styles.slot, 
                isSlotFocused && styles.slotFocused,
                error && styles.slotError,
                // If filled, maybe styling?
                char ? styles.slotFilled : {}
              ]}
            >
              <Text style={styles.slotText}>{char}</Text>
              {isSlotFocused && !char && <View style={styles.cursor} />} 
            </View>
          );
        })}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 16,
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
  },
  slotsContainer: {
    flexDirection: 'row',
    gap: 8,
    writingDirection: 'ltr', // Ensure LTR for numbers
  },
  slot: {
    width: 48,
    height: 56,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  slotFilled: {
    borderColor: '#9CA3AF',
  },
  slotFocused: {
    borderColor: '#10B981',
    borderWidth: 2,
    backgroundColor: '#F0FDF4',
    transform: [{ scale: 1.05 }], // Subtle pop
  },
  slotError: {
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
  },
  slotText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  cursor: {
    width: 2,
    height: 24,
    backgroundColor: '#10B981',
    position: 'absolute',
  }
});
