import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Image, ActivityIndicator, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { supabase } from '../lib/storageClient';

export default function FileUploader() {
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permiso requerido', 'Se necesita acceso a la galería.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setImage(result.assets[0]);
      setStatusMsg('');
    }
  };

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: '*/*',
      copyToCacheDirectory: true,
    });
    if (!result.canceled) {
      setFile(result.assets[0]);
      setStatusMsg('');
    }
  };

  const uploadToSupabase = async (uri: string, fileName: string, mimeType: string) => {
    const uniqueName = `${Date.now()}_${fileName}`;

    const formData = new FormData();
    formData.append('file', {
      uri,
      name: uniqueName,
      type: mimeType,
    } as any);

    const { data, error } = await supabase.storage
      .from('Archivos')
      .upload(uniqueName, formData, { contentType: mimeType });

    if (error) throw error;
    return uniqueName;
  };

  const handleUpload = async () => {
    if (!image && !file) {
      Alert.alert('Sin contenido', 'Selecciona una imagen o un archivo primero.');
      return;
    }
    setUploading(true);
    setStatusMsg('');
    try {
      const results: string[] = [];
      if (image) {
        const name = image.fileName ?? `photo_${Date.now()}.jpg`;
        const mime = image.mimeType ?? 'image/jpeg';
        const uploaded = await uploadToSupabase(image.uri, name, mime);
        results.push(`Imagen subida:\n${uploaded}`);
      }
      if (file) {
        const uploaded = await uploadToSupabase(
          file.uri, file.name,
          file.mimeType ?? 'application/octet-stream'
        );
        results.push(`Archivo subido:\n${uploaded}`);
      }
      setStatusMsg(results.join('\n\n'));
    } catch (err: any) {
      setStatusMsg(`Error: ${err.message ?? 'Error desconocido'}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.wrapper}>

      {/* Imagen */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Imagen</Text>
        <TouchableOpacity style={styles.btnVerde} onPress={pickImage}>
          <Text style={styles.btnText}>Seleccionar imagen</Text>
        </TouchableOpacity>
        {image && <Image source={{ uri: image.uri }} style={styles.preview} />}
      </View>

      {/* Archivo */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Archivo</Text>
        <TouchableOpacity style={styles.btnOscuro} onPress={pickFile}>
          <Text style={styles.btnText}>Seleccionar archivo</Text>
        </TouchableOpacity>
        {file && (
          <View style={styles.fileChip}>
            <Text style={styles.fileChipText}>📎 {file.name}</Text>
          </View>
        )}
      </View>

      {/* Subir */}
      <TouchableOpacity
        style={[styles.btnSubir, uploading && styles.btnDisabled]}
        onPress={handleUpload}
        disabled={uploading}
      >
        <Text style={styles.btnSubirText}>
          {uploading ? 'Subiendo...' : 'Subir al servicio'}
        </Text>
      </TouchableOpacity>

      {uploading && (
        <ActivityIndicator size="large" color="#1b4332" style={{ marginTop: 16 }} />
      )}

      {statusMsg !== '' && (
        <View style={[
          styles.statusBox,
          statusMsg.includes('Error') ? styles.statusError : styles.statusOk,
        ]}>
          <Text style={styles.statusText}>{statusMsg}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper:      { width: '100%', alignItems: 'center' },
  card:         { width: '100%', backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: '#d1fae5', elevation: 2 },
  cardLabel:    { fontSize: 14, fontWeight: '700', color: '#1b4332', marginBottom: 10 },
  btnVerde:     { backgroundColor: '#52b788', paddingVertical: 13, borderRadius: 10, alignItems: 'center' },
  btnOscuro:    { backgroundColor: '#1b4332', paddingVertical: 13, borderRadius: 10, alignItems: 'center' },
  btnText:      { color: '#fff', fontWeight: '600', fontSize: 15 },
  preview:      { width: '100%', height: 180, borderRadius: 10, marginTop: 12 },
  fileChip:     { marginTop: 10, backgroundColor: '#f0fdf4', borderRadius: 8, padding: 10, borderWidth: 1, borderColor: '#bbf7d0' },
  fileChipText: { color: '#1b4332', fontSize: 13 },
  btnSubir:     { backgroundColor: '#1b4332', width: '100%', paddingVertical: 16, borderRadius: 14, alignItems: 'center', marginTop: 4, marginBottom: 16 },
  btnSubirText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  btnDisabled:  { opacity: 0.5 },
  statusBox:    { padding: 16, borderRadius: 12, width: '100%' },
  statusOk:     { backgroundColor: '#dcfce7', borderWidth: 1, borderColor: '#86efac' },
  statusError:  { backgroundColor: '#fee2e2', borderWidth: 1, borderColor: '#fca5a5' },
  statusText:   { color: '#1b4332', fontSize: 13, lineHeight: 22 },
});
