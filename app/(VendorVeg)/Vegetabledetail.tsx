import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, FlatList, TouchableOpacity, ActivityIndicator, Alert, TextInput } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import CropBidding from './CropBidding';

const VegetableDetail = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [vegetable, setVegetable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(''); // Initialize as empty string for better input handling
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [vendorName, setVendorName] = useState('');
  const [vendorId, setVendorId] = useState('67cbc52aa7625831ac0d3f3f'); // Updated to match actual farmer ID
  
  // IP address from the provided data
  const BASE_URL = 'http://192.168.137.215:3000';

  useEffect(() => {
    if (id) {
      // We'll directly use the fetchFromVegetableList as primary method
      // since the single vegetable endpoint is returning 404
      fetchFromVegetableList();
    } else {
      setLoading(false);
      console.error('No vegetable ID provided');
    }
  }, [id]);

  useEffect(() => {
    if (vegetable && vegetable.farmerId) {
      fetchVendorDetails(vegetable.farmerId);
      // Initialize quantity to minQuantity when vegetable data is loaded
      setQuantity(vegetable.minQuantity.toString());
    }
  }, [vegetable]);

  // Using the vegetable list API directly since it's working
  const fetchFromVegetableList = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/crops-get/67cbc52aa7625831ac0d3f3f`);
      
      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success && data.data) {
        console.log('Fetched vegetables list:', data.data);
        // Find the vegetable with the matching ID
        const found = data.data.find(item => item._id === id);
        if (found) {
          // Fix the quantity format - in the JSON it's an array [min, max], 
          // but the component expects a single number
          const processedVegetable = found;
          
          processedVegetable.minQuantity = processedVegetable.quantity[0]
          processedVegetable.maxQuantity = processedVegetable.quantity[1]

          setVegetable(processedVegetable);
        } else {
          console.error('Vegetable not found in the list');
          // Create a dummy vegetable for testing/development
          setVegetable(createDummyVegetable());
        }
      } else {
        console.error('Failed to fetch vegetables list:', data.message);
        // Create a dummy vegetable for testing/development
        setVegetable(createDummyVegetable());
      }
    } catch (error) {
      console.error('Error fetching vegetables list:', error);
      // Create a dummy vegetable for testing/development
      setVegetable(createDummyVegetable());
    } finally {
      setLoading(false);
    }
  };

  const fetchVendorDetails = async (fid) => {
    try {
      // Since the vendor API is also returning 404, we'll use a fallback approach
      // In a real app, you would fix the API endpoint
      setVendorName('Local Farmer'); // Fallback vendor name
    } catch (error) {
      console.error('Error fetching vendor details:', error);
      setVendorName('Local Farmer'); // Fallback vendor name
    }
  };

  // Function to create a dummy vegetable for development/testing
  const createDummyVegetable = () => {
    return {
      _id: id || 'dummy-id',
      name: 'Sample Vegetable',
      basePrice: 120,
      quantity: [5, 50], // Array with [min, max]
      minQuantity: 5,    // Add explicit min/max for easier access
      maxQuantity: 50,
      status: 'open',
      harvestDate: new Date().toISOString(),
      listedAt: new Date().toISOString(),
      images: [
        'https://res.cloudinary.com/dpo5abfla/image/upload/v1741422102/z1qivxocthligc6vgnck.webp'
      ],
      videos: [],
      farmerId: vendorId
    };
  };

  const incrementQuantity = () => {
    // Handle cases where quantity might be a string or empty
    const currentQuantity = parseInt(quantity, 10) || vegetable.minQuantity;
    // Make sure we don't exceed the max quantity
    setQuantity(
      currentQuantity < vegetable.maxQuantity 
        ? (currentQuantity + 1).toString() 
        : vegetable.maxQuantity.toString()
    );
  };
  
  const decrementQuantity = () => {
    // Handle cases where quantity might be a string or empty
    const currentQuantity = parseInt(quantity, 10) || vegetable.minQuantity;
    // Make sure we don't go below the min quantity
    setQuantity(
      currentQuantity > vegetable.minQuantity 
        ? (currentQuantity - 1).toString() 
        : vegetable.minQuantity.toString()
    );
  };

  const handleQuantityChange = (text) => {
    // Allow empty string or digits only
    if (text === '' || /^\d+$/.test(text)) {
      setQuantity(text);
    }
  };

  const validateFinalQuantity = () => {
    // If quantity is empty string or not a number, reset to minimum
    if (quantity === '' || isNaN(parseInt(quantity, 10))) {
      setQuantity(vegetable.minQuantity.toString());
      return;
    }
    
    const numQuantity = parseInt(quantity, 10);
    
    // Ensure quantity is within valid range between minQuantity and maxQuantity
    if (numQuantity < vegetable.minQuantity) {
      setQuantity(vegetable.minQuantity.toString());
    } else if (numQuantity > vegetable.maxQuantity) {
      setQuantity(vegetable.maxQuantity.toString());
    }
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid date';
    }
  };

  const handleAddToCart = () => {
    // Ensure quantity is valid before adding to cart
    validateFinalQuantity();
    const numQuantity = parseInt(quantity, 10);
    
    // Implementation for adding to cart would go here
    Alert.alert(
      "Added to Cart",
      `${numQuantity} kg of ${vegetable.name} added to your cart`,
      [{ text: "OK" }]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CD964" />
        <Text style={styles.loadingText}>Loading vegetable details...</Text>
      </View>
    );
  }

  if (!vegetable) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={50} color="#ff6b6b" />
        <Text style={styles.errorTitle}>Vegetable Not Found</Text>
        <Text style={styles.errorText}>We couldn't find the vegetable you're looking for.</Text>
        <TouchableOpacity style={styles.backButtonLarge} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Get the current quantity as a number for calculations
  const currentQuantityNum = parseInt(quantity, 10) || vegetable.minQuantity;

  // Create a data array for FlatList that combines all content sections
  const sections = [
    { key: 'mainContent', type: 'mainContent' },
    { key: 'bidding', type: 'bidding' }
  ];

  // Render each section based on its type
  const renderItem = ({ item }) => {
    if (item.type === 'mainContent') {
      return (
        <>
          {/* Header with back button */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
            <View style={styles.headerRight}>
              <TouchableOpacity style={styles.iconButton}>
                <Ionicons name="heart-outline" size={24} color="black" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <Ionicons name="share-social-outline" size={24} color="black" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Image Carousel */}
          <View style={styles.imageContainer}>
            {vegetable.images && vegetable.images.length > 0 ? (
              <Image 
                source={{ uri: vegetable.images[activeImageIndex] }} 
                style={styles.mainImage} 
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.mainImage, styles.noImage]}>
                <Ionicons name="image-outline" size={50} color="#ddd" />
                <Text style={styles.noImageText}>No image available</Text>
              </View>
            )}
            
            {/* Image indicators */}
            {vegetable.images && vegetable.images.length > 1 && (
              <View style={styles.indicators}>
                {vegetable.images.map((_, index) => (
                  <TouchableOpacity 
                    key={index} 
                    style={[styles.indicator, index === activeImageIndex && styles.activeIndicator]}
                    onPress={() => setActiveImageIndex(index)}
                  />
                ))}
              </View>
            )}
          </View>

          {/* Vegetable Information */}
          <View style={styles.infoContainer}>
            <Text style={styles.vegetableName}>{vegetable.name}</Text>
            <Text style={styles.vegetablePrice}>Rs {vegetable.basePrice}/kg</Text>
            
            <View style={styles.divider} />
            
            <View style={styles.detailsContainer}>
              <View style={styles.detailItem}>
                <Ionicons name="calendar-outline" size={18} color="#4CD964" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Harvest Date</Text>
                  <Text style={styles.detailValue}>{formatDate(vegetable.harvestDate)}</Text>
                </View>
              </View>
              
              <View style={styles.detailItem}>
                <Ionicons name="cube-outline" size={18} color="#4CD964" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Available Quantity</Text>
                  <Text style={styles.detailValue}>{vegetable.minQuantity} - {vegetable.maxQuantity} kg</Text>
                </View>
              </View>
              
              <View style={styles.detailItem}>
                <Ionicons name="time-outline" size={18} color="#4CD964" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Listed On</Text>
                  <Text style={styles.detailValue}>{formatDate(vegetable.listedAt)}</Text>
                </View>
              </View>
              
              <View style={styles.detailItem}>
                <Ionicons name="person-outline" size={18} color="#4CD964" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Farmer</Text>
                  <Text style={styles.detailValue}>{vendorName || 'Local Farmer'}</Text>
                </View>
              </View>
              
              <View style={styles.detailItem}>
                <Ionicons name="information-circle-outline" size={18} color="#4CD964" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Status</Text>
                  <Text style={[styles.statusBadge, 
                    { backgroundColor: vegetable.status === 'open' ? '#e3f9e5' : '#ffe8e8',
                      color: vegetable.status === 'open' ? '#4CD964' : '#ff6b6b' }]}>
                    {vegetable.status === 'open' ? 'Available' : 'Sold Out'}
                  </Text>
                </View>
              </View>
            </View>
            
            <View style={styles.divider} />

            {/* Quantity Selector with Custom Input */}
            <View style={styles.quantityContainer}>
              <Text style={styles.sectionTitle}>Quantity</Text>
              <View style={styles.quantityInputContainer}>
                <TouchableOpacity 
                  onPress={decrementQuantity} 
                  style={styles.quantityButton}
                  disabled={currentQuantityNum <= vegetable.minQuantity}
                >
                  <Text style={[styles.quantityButtonText, currentQuantityNum <= vegetable.minQuantity && styles.disabledText]}>-</Text>
                </TouchableOpacity>
                
                <TextInput
                  style={styles.quantityInput}
                  value={quantity}
                  onChangeText={handleQuantityChange}
                  onBlur={validateFinalQuantity}
                  keyboardType="numeric"
                  maxLength={4}
                  selectTextOnFocus={true}
                />
                <Text style={styles.unitText}>kg</Text>
                
                <TouchableOpacity 
                  onPress={incrementQuantity} 
                  style={styles.quantityButton}
                  disabled={currentQuantityNum >= vegetable.maxQuantity}
                >
                  <Text style={[styles.quantityButtonText, currentQuantityNum >= vegetable.maxQuantity && styles.disabledText]}>+</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.quantityLimit}>
                Required: Minimum {vegetable.minQuantity} kg, Maximum {vegetable.maxQuantity} kg
              </Text>
            </View>
            
            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>Total Price:</Text>
              <Text style={styles.totalPrice}>Rs {(vegetable.basePrice * currentQuantityNum).toLocaleString()}</Text>
            </View>

            {/* Videos section if available */}
            {vegetable.videos && vegetable.videos.length > 0 && (
              <View style={styles.videoSection}>
                <Text style={styles.sectionTitle}>Videos</Text>
                <TouchableOpacity style={styles.videoButton}>
                  <Ionicons name="play-circle-outline" size={24} color="white" />
                  <Text style={styles.videoButtonText}>Watch Video</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </>
      );
    } else if (item.type === 'bidding') {
      return (
        <View style={styles.biddingContainer}>
          {vegetable && (
            <CropBidding 
              cropId={vegetable._id}
              currentPrice={vegetable.basePrice}
              onBidPlaced={(newBidPrice) => {
                console.log(`New bid placed: ${newBidPrice}`);
              }}
            />
          )}
        </View>
      );
    }
    return null;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.container}>
        <FlatList
          data={sections}
          renderItem={renderItem}
          keyExtractor={item => item.key}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 80 }} // Add padding for the bottom button
        />
        
        {/* Add to Cart Button */}
        <View style={styles.bottomContainer}>
          <TouchableOpacity 
            style={[styles.addToCartButton, vegetable.status !== 'open' && styles.disabledButton]}
            disabled={vegetable.status !== 'open'}
            onPress={handleAddToCart}
          >
            <Ionicons name="cart-outline" size={20} color="white" />
            <Text style={styles.addToCartText}>
              {vegetable.status === 'open' ? 'Add to Cart' : 'Currently Unavailable'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f8f2',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#888',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 5,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 25,
  },
  backButtonLarge: {
    backgroundColor: '#4CD964',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 25,
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 20,
    elevation: 2,
  },
  headerRight: {
    flexDirection: 'row',
  },
  iconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 20,
    marginLeft: 10,
    elevation: 2,
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  mainImage: {
    width: '90%',
    height: 250,
    borderRadius: 20,
  },
  noImage: {
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageText: {
    marginTop: 10,
    color: '#999',
  },
  indicators: {
    flexDirection: 'row',
    marginTop: 15,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ccc',
    marginHorizontal: 4,
  },
  activeIndicator: {
    backgroundColor: '#4CD964',
    width: 16,
  },
  infoContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    marginTop: 10,
  },
  vegetableName: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  vegetablePrice: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#4CD964',
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 20,
  },
  detailsContainer: {
    marginBottom: 10,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailText: {
    marginLeft: 12,
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: '#888',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 3,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignSelf: 'flex-start',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  quantityContainer: {
    marginBottom: 20,
  },
  quantityInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
    padding: 8,
    marginBottom: 5,
  },
  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  quantityButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  disabledText: {
    color: '#ccc',
  },
  quantityInput: {
    height: 40,
    width: 60,
    backgroundColor: 'white',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 10,
  },
  unitText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 10,
  },
  quantityLimit: {
    fontSize: 13,
    color: '#888',
    marginTop: 5,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  totalLabel: {
    fontSize: 16,
    color: '#888',
  },
  totalPrice: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  videoSection: {
    marginTop: 24,
  },
  videoButton: {
    flexDirection: 'row',
    backgroundColor: '#6c63ff',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },
  // New style for the bidding container
  biddingContainer: {
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 20,
  },
  bottomContainer: {
    padding: 16,
    backgroundColor: 'white',
    elevation: 10,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  addToCartButton: {
    backgroundColor: '#4CD964',
    height: 56,
    borderRadius: 28,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#c8c8c8',
  },
  addToCartText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 10,
  },
});

export default VegetableDetail;