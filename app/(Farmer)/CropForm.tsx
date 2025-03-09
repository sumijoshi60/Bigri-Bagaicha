import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';

const CropFormPage = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    quantity: '',
    minQuantity: '',
    maxQuantity: '',
    basePrice: '',
    expiryDate: '',
    description: '',
    image: null
  });
  
  const handleChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value
    });
  };

  const handleSubmit = async () => {
    // Validate form
    if (!formData.name || !formData.quantity || !formData.basePrice) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    // Validate date format (simple validation)
    const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
    if (formData.expiryDate && !dateRegex.test(formData.expiryDate)) {
      Alert.alert('Error', 'Please enter a valid date in DD/MM/YYYY format');
      return;
    }
    
    // Validate min/max quantity if provided
    if (formData.minQuantity && formData.maxQuantity) {
      const min = parseFloat(formData.minQuantity);
      const max = parseFloat(formData.maxQuantity);
      
      if (min > max) {
        Alert.alert('Error', 'Minimum quantity cannot be greater than maximum quantity');
        return;
      }
    }

    try {
      // Make sure to properly encode the data, especially the image URI
      const dataToSend = { ...formData };
      
      // Navigate to the details page with form data
      router.push({
        pathname: '/CropDetailsPage',
        params: {
          // Convert the formData to URL-safe strings and properly encode the image URI
          cropData: JSON.stringify(dataToSend)
        }
      });
    } catch (error) {
      console.error('Error navigating to details page:', error);
      Alert.alert('Error', 'Failed to navigate to details page. Please try again.');
    }
  };

  const pickImage = async () => {
    // Request permission to access the media library
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Sorry, we need camera roll permissions to make this work!');
      return;
    }
    
    // Launch the image picker
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    
    if (!result.canceled) {
      // Get the selected asset
      const selectedAsset = result.assets[0];
      
      // Update form data with the selected image
      handleChange('image', selectedAsset.uri);
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{flex: 1}}>
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.backButton}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Add New Crop</Text>
            <View style={{width: 50}} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.formScrollView}>
            <View style={styles.formContainer}>
              <View style={styles.imageSection}>
                <TouchableOpacity 
                  style={styles.imagePlaceholder} 
                  onPress={pickImage}
                >
                  {formData.image ? (
                    <Image 
                      source={{ uri: formData.image }} 
                      style={styles.cropImage} 
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.addImageContainer}>
                      <Text style={styles.addImageText}>+</Text>
                      <Text style={styles.addImageLabel}>Add Crop Image</Text>
                    </View>
                  )}
                </TouchableOpacity>
                <Text style={styles.imageHelperText}>Tap to select an image from gallery</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Crop Name*</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter crop name"
                  value={formData.name}
                  onChangeText={(text) => handleChange('name', text)}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Quantity (kg)*</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter quantity in kg"
                  keyboardType="numeric"
                  value={formData.quantity}
                  onChangeText={(text) => handleChange('quantity', text)}
                />
              </View>
              
              <View style={styles.rowContainer}>
                <View style={styles.halfInputGroup}>
                  <Text style={styles.inputLabel}>Min Quantity (kg)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Min quantity"
                    keyboardType="numeric"
                    value={formData.minQuantity}
                    onChangeText={(text) => handleChange('minQuantity', text)}
                  />
                </View>
                
                <View style={styles.halfInputGroup}>
                  <Text style={styles.inputLabel}>Max Quantity (kg)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Max quantity"
                    keyboardType="numeric"
                    value={formData.maxQuantity}
                    onChangeText={(text) => handleChange('maxQuantity', text)}
                  />
                </View>
              </View>
              <Text style={styles.helperText}>Optional: Set minimum and maximum order quantities</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Price (Rs/kg)*</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter price per kg"
                  keyboardType="numeric"
                  value={formData.basePrice}
                  onChangeText={(text) => handleChange('basePrice', text)}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Expiry Date</Text>
                <TextInput
                  style={styles.input}
                  placeholder="DD/MM/YYYY"
                  value={formData.expiryDate}
                  onChangeText={(text) => handleChange('expiryDate', text)}
                />
                <Text style={styles.helperText}>Enter date in DD/MM/YYYY format</Text>
              </View>

              <View style={styles.descriptionGroup}>
                <Text style={styles.inputLabel}>Description (Optional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter any additional details about the crop"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  value={formData.description}
                  onChangeText={(text) => handleChange('description', text)}
                />
              </View>

              <TouchableOpacity 
                style={styles.submitButton}
                onPress={handleSubmit}
              >
                <Text style={styles.submitButtonText}>Add Crop</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f8f2',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  formScrollView: {
    flex: 1,
  },
  formContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
  },
  imageSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 8,
  },
  cropImage: {
    width: '100%',
    height: '100%',
  },
  addImageContainer: {
    alignItems: 'center',
  },
  addImageText: {
    fontSize: 40,
    color: '#4CD964',
    fontWeight: 'bold',
  },
  addImageLabel: {
    fontSize: 16,
    color: '#4CD964',
    marginTop: 5,
  },
  imageHelperText: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  inputGroup: {
    marginBottom: 16,
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  halfInputGroup: {
    width: '48%',
  },
  inputLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#FAFAFA',
  },
  helperText: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
    marginBottom: 12,
  },
  descriptionGroup: {
    marginBottom: 24,
  },
  textArea: {
    height: 100,
  },
  submitButton: {
    backgroundColor: '#4CD964',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  }
});

export default CropFormPage;