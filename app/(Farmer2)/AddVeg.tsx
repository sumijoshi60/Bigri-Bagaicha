import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, 
  Image, ActivityIndicator, Alert, Platform, KeyboardAvoidingView 
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';

const AddVegetableScreen = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [minQuantity, setMinQuantity] = useState('');
  const [maxQuantity, setMaxQuantity] = useState('');
  const [images, setImages] = useState([]);
  const [harvestDate, setHarvestDate] = useState(new Date().toISOString().split('T')[0]);

  const farmerId = "67cbc52aa7625831ac0d3f3f";

  // Request camera permissions
  useEffect(() => {
    (async () => {
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission needed', 'Camera roll permissions are required to upload images.');
        }
      }
    })();
  }, []);

  const handleImagePick = async () => {
    if (images.length >= 3) {
      Alert.alert('Maximum images', 'You can only upload up to 3 images.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets?.length > 0) {
      setImages([...images, result.assets[0].uri]);
    }
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    if (!name.trim()) {
      Alert.alert('Missing information', 'Please enter a vegetable name.');
      return false;
    }
    if (!basePrice.trim() || isNaN(Number(basePrice)) || Number(basePrice) <= 0) {
      Alert.alert('Invalid price', 'Please enter a valid price greater than 0.');
      return false;
    }
    if (!minQuantity.trim() || isNaN(Number(minQuantity)) || Number(minQuantity) <= 0) {
      Alert.alert('Invalid quantity', 'Please enter a valid minimum quantity greater than 0.');
      return false;
    }
    if (!maxQuantity.trim() || isNaN(Number(maxQuantity)) || Number(maxQuantity) <= 0) {
      Alert.alert('Invalid quantity', 'Please enter a valid maximum quantity greater than 0.');
      return false;
    }
    if (Number(minQuantity) > Number(maxQuantity)) {
      Alert.alert('Invalid quantity range', 'Minimum quantity cannot be greater than maximum quantity.');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError(null);

      // Prepare data for API
      const vegetableData = {
        name,
        basePrice: Number(basePrice),
        quantity: [Number(minQuantity), Number(maxQuantity)],
        harvestDate,
        images:["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTba3FfUO6CI9cySnHdGt1roZY60bdUInxLXQ&s"],
        videos:[],
        farmerId,
        // status: "open"
      };

      console.log('Submitting vegetable data:', JSON.stringify(vegetableData));

      const response = await fetch(`http://192.168.137.215:3000/api/crop-add/${farmerId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vegetableData),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        Alert.alert('Success', 'Vegetable added successfully!', [
          { text: 'OK', onPress: () => router.replace('/') }
        ]);
      } else {
        throw new Error(result.message || 'Failed to add vegetable');
      }
    } catch (err) {
      setError(err.message);
      Alert.alert('Error', `Failed to add vegetable: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
          style={styles.container}
        >
          <ScrollView contentContainerStyle={styles.scrollViewContent}>
            <View style={styles.header}>
              <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Text style={styles.backButtonText}>← Back</Text>
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Add New Vegetable</Text>
            </View>

            <View style={styles.formSection}>
              <Text style={styles.labelText}>Vegetable Name*</Text>
              <TextInput 
                style={styles.input} 
                placeholder="e.g. Tomato" 
                value={name} 
                onChangeText={setName}
                maxLength={50}
              />

             

              <Text style={styles.labelText}>Price per kg (Rs)*</Text>
              <TextInput 
                style={styles.input} 
                placeholder="e.g. 40" 
                value={basePrice} 
                onChangeText={setBasePrice} 
                keyboardType="numeric"
              />

              <Text style={styles.labelText}>Min Quantity (kg)*</Text>
              <TextInput 
                style={styles.input} 
                placeholder="e.g. 10" 
                value={minQuantity} 
                onChangeText={setMinQuantity} 
                keyboardType="numeric"
              />

              <Text style={styles.labelText}>Max Quantity (kg)*</Text>
              <TextInput 
                style={styles.input} 
                placeholder="e.g. 50" 
                value={maxQuantity} 
                onChangeText={setMaxQuantity} 
                keyboardType="numeric"
              />

              <Text style={styles.labelText}>Harvest Date</Text>
              <TextInput 
                style={styles.input} 
                placeholder="YYYY-MM-DD" 
                value={harvestDate} 
                onChangeText={setHarvestDate}
              />

              <Text style={styles.labelText}>Photos (Max 3)</Text>
              <View style={styles.imagesContainer}>
                {images.map((uri, index) => (
                  <View key={index} style={styles.imagePreviewContainer}>
                    <Image source={{ uri }} style={styles.imagePreview} />
                    <TouchableOpacity 
                      style={styles.removeImageButton} 
                      onPress={() => removeImage(index)}
                    >
                      <Text style={styles.removeImageButtonText}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                
                {images.length < 3 && (
                  <TouchableOpacity style={styles.addImageButton} onPress={handleImagePick}>
                    <Text style={styles.addImageButtonText}>+</Text>
                    <Text style={styles.addImageLabel}>Add Photo</Text>
                  </TouchableOpacity>
                )}
              </View>

              <TouchableOpacity 
                style={[styles.submitButton, loading && styles.disabledButton]} 
                onPress={handleSubmit} 
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.submitButtonText}>Add Vegetable</Text>
                )}
              </TouchableOpacity>

              {error && <Text style={styles.errorText}>{error}</Text>}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f2f8f2' 
  },
  scrollViewContent: { 
    padding: 16, 
    paddingBottom: 40 
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: '#4CD964',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  formSection: { 
    backgroundColor: 'white', 
    borderRadius: 16, 
    padding: 20, 
    marginBottom: 20, 
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  labelText: { 
    fontSize: 14, 
    fontWeight: '600', 
    marginBottom: 8, 
    color: '#444' 
  },
  input: { 
    backgroundColor: '#f8f8f8', 
    borderRadius: 8, 
    padding: 12, 
    marginBottom: 16, 
    borderWidth: 1, 
    borderColor: '#e0e0e0' 
  },
  textArea: { 
    height: 100, 
    textAlignVertical: 'top' 
  },
  imagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  imagePreviewContainer: {
    position: 'relative',
    marginRight: 10,
    marginBottom: 10,
  },
  imagePreview: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#ff4d4d',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeImageButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  addImageButton: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  addImageButtonText: {
    fontSize: 24,
    color: '#888',
  },
  addImageLabel: {
    fontSize: 12,
    color: '#888',
  },
  submitButton: { 
    backgroundColor: '#4CD964', 
    borderRadius: 10, 
    padding: 15, 
    alignItems: 'center' 
  },
  disabledButton: {
    backgroundColor: '#a3e9af',
  },
  submitButtonText: { 
    color: 'white', 
    fontWeight: 'bold', 
    fontSize: 16 
  },
  errorText: { 
    color: 'red', 
    marginTop: 10, 
    textAlign: 'center' 
  },
});

export default AddVegetableScreen;