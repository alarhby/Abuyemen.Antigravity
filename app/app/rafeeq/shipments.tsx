import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function Shipments() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Shipments Screen (Under Construction)</Text>
      <Text style={styles.subtext}>Will integrate with /rafeeq/shipments [GET]</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F4F6FF' },
  text: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  subtext: { color: '#4D5D73' }
});
