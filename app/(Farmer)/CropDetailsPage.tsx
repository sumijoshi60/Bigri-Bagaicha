import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const CropDetailPage = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Parse the crop data from URL parameters
  const cropData = params.cropData ? JSON.parse(params.cropData) : null;
  
  if (!cropData) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={{flex: 1}}>
          <View style={styles.container}>
            <View style={styles.header}>
              <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.backButton}>← Back</Text>
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Crop Details</Text>
              <View style={{width: 50}} />
            </View>
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>No crop data available</Text>
            </View>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{flex: 1}}>
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.backButton}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Crop Details</Text>
            <View style={{width: 50}} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.detailsScrollView}>
            <View style={styles.detailsContainer}>
              {cropData.image ? (
                <View style={styles.imageContainer}>
                  <Image 
                    source={{ uri: cropData.image }} 
                    style={styles.cropImage} 
                    resizeMode="cover"
                  />
                </View>
              ) : (
                <View style={styles.noImageContainer}>
                  <Text style={styles.noImageText}>No Image Available</Text>
                </View>
              )}

              <View style={styles.infoSection}>
                <Text style={styles.cropName}>{cropData.name}</Text>
                
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Quantity:</Text>
                  <Text style={styles.infoValue}>{cropData.quantity} kg</Text>
                </View>
                
                {(cropData.minQuantity || cropData.maxQuantity) && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Order Limits:</Text>
                    <View style={styles.quantityLimitsContainer}>
                      {cropData.minQuantity && (
                        <Text style={styles.infoValue}>Min: {cropData.minQuantity} kg</Text>
                      )}
                      {cropData.maxQuantity && (
                        <Text style={styles.infoValue}>Max: {cropData.maxQuantity} kg</Text>
                      )}
                    </View>
                  </View>
                )}
                
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Price:</Text>
                  <Text style={styles.infoValue}>Rs. {cropData.basePrice}/kg</Text>
                </View>
                
                {cropData.expiryDate ? (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Expiry Date:</Text>
                    <Text style={styles.infoValue}>{cropData.expiryDate}</Text>
                  </View>
                ) : null}

                {cropData.description ? (
                  <View style={styles.descriptionContainer}>
                    <Text style={styles.descriptionLabel}>Description:</Text>
                    <Text style={styles.descriptionText}>{cropData.description}</Text>
                  </View>
                ) : null}
              </View>

              <TouchableOpacity 
                style={styles.editButton}
                onPress={() => router.back()}
              >
                <Text style={styles.editButtonText}>Edit Crop</Text>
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
  detailsScrollView: {
    flex: 1,
  },
  detailsContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
    elevation: 2,
  },
  imageContainer: {
    width: '100%',
    height: 250,
    backgroundColor: '#E8F5E9',
  },
  cropImage: {
    width: '100%',
    height: '100%',
  },
  noImageContainer: {
    width: '100%',
    height: 150,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageText: {
    color: '#888',
    fontSize: 16,
  },
  infoSection: {
    padding: 20,
  },
  cropName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  infoLabel: {
    width: 100,
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  quantityLimitsContainer: {
    flex: 1,
  },
  descriptionContainer: {
    marginTop: 8,
  },
  descriptionLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
  },
  editButton: {
    backgroundColor: '#4CD964',
    padding: 16,
    alignItems: 'center',
  },
  editButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
  }
});

export default CropDetailPage;