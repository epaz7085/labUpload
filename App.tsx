import React from 'react';
import { ScrollView, Text, StyleSheet, View } from 'react-native';
import FileUploader from './components/FileUploader';

export default function App() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Subida de Archivos</Text>
        <Text style={styles.subtitle}>Sistema de Gestión Médica</Text>
      </View>
      <FileUploader />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f0fdf4',
    padding: 20,
    paddingTop: 60,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  icon: {
    fontSize: 48,
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1b4332',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#52b788',
    fontWeight: '500',
  },
});
