import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AcceptBidModal from './AcceptBidModal';

const FarmerVegetableDetail = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedBid, setSelectedBid] = useState(null);
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [vegetable, setVegetable] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bidLoading, setBidLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  
  // IP address from the provided data
  const BASE_URL = 'http://192.168.137.215:3000';

  useEffect(() => {
    if (id) {
      fetchVegetableDetails();
      fetchBidsForCrop();
    } else {
      setLoading(false);
      console.error('No vegetable ID provided');
    }
  }, [id]);

  const fetchVegetableDetails = async () => {
    try {
      // Fetch from crops-get endpoint
      const response = await fetch(`${BASE_URL}/api/crops-get/67cbc52aa7625831ac0d3f3f`);
      
      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success && data.data) {
        // Find the vegetable with the matching ID
        const found = data.data.find(item => item._id === id);
        if (found) {
          // Process the vegetable data
          const processedVegetable = {...found};
          
          // Convert quantity array to min/max for easier use
          if (Array.isArray(processedVegetable.quantity)) {
            processedVegetable.minQuantity = processedVegetable.quantity[0];
            processedVegetable.maxQuantity = processedVegetable.quantity[1];
          }

          console.log(processedVegetable);
          

          setVegetable(processedVegetable);
        } else {
          console.error('Vegetable not found in the list');
        }
      } else {
        console.error('Failed to fetch vegetables list:', data.message);
      }
    } catch (error) {
      console.error('Error fetching vegetable details:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBidsForCrop = async () => {
    try {
      setBidLoading(true);
      const response = await fetch(`${BASE_URL}/api/get-all-bids-by-crop-id/${id}`);
      
      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        // Sort bids by price (highest first)
        const sortedBids = result.data.sort((a, b) => b.bidPrice - a.bidPrice);
        setBids(sortedBids);
      } else {
        // Instead of showing an error, just set empty bids array
        setBids([]);
        console.log('No bids found or other issue:', result.message);
      }
    } catch (error) {
      // Handle error gracefully without showing error to user
      console.log('Error fetching bids, showing empty bids:', error);
      setBids([]);
    } finally {
      setBidLoading(false);
    }
  };

  const handleAcceptBid = (bid) => {
    setSelectedBid(bid);
    setModalVisible(true);
  };

  const onConfirmBid = async (orderData, responseData) => {
    try {
      console.log('Order confirmed:', orderData);
      console.log('Server response:', responseData);

      // Close the modal
      setModalVisible(false);
      
      // Show success message
      Alert.alert(
        "Bid Accepted",
        "You have successfully accepted this bid. The buyer will be notified.",
        [{ text: "OK", onPress: () => router.back() }]
      );
      
      // You could also update the UI to reflect the accepted bid
      // For example, update the vegetable status
      setVegetable(prev => ({
        ...prev,
        status: 'accepted'
      }));
      
      // Refresh bids to show updated status
      fetchBidsForCrop();
      
    } catch (error) {
      console.error('Error handling bid confirmation:', error);
      Alert.alert("Error", "There was a problem processing your acceptance. Please try again.");
    }
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid date';
    }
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

  // Create a data array for FlatList that combines all content sections
  const sections = [
    { key: 'vegetableDetails', type: 'vegetableDetails' },
    { key: 'bids', type: 'bids' }
  ];

  // Render each section based on its type
  const renderItem = ({ item }) => {
    if (item.type === 'vegetableDetails') {
      return (
        <>
          {/* Header with back button */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
            <View style={styles.headerRight}>
              <TouchableOpacity style={styles.iconButton}>
                <Ionicons name="share-social-outline" size={24} color="black" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton} onPress={() => router.push('/edit-vegetable')}>
                <Ionicons name="create-outline" size={24} color="black" />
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
            <View style={styles.priceRow}>
              <Text style={styles.vegetablePrice}>Rs {vegetable.basePrice}/kg</Text>
              <Text style={styles.baseLabel}>Base Price</Text>
            </View>
            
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
                  <Text style={styles.detailValue}>
                    {vegetable.minQuantity && vegetable.maxQuantity 
                      ? `${vegetable.minQuantity} - ${vegetable.maxQuantity} kg`
                      : vegetable.quantity ? `${vegetable.quantity} kg` : 'Not specified'}
                  </Text>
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
                <Ionicons name="information-circle-outline" size={18} color="#4CD964" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Status</Text>
                  <Text style={[styles.statusBadge, 
                    { backgroundColor: vegetable.status === 'open' || vegetable.status === 'pending' ? '#e3f9e5' : '#ffe8e8',
                      color: vegetable.status === 'open' || vegetable.status === 'pending' ? '#4CD964' : '#ff6b6b' }]}>
                    {vegetable.status ? vegetable.status.charAt(0).toUpperCase() + vegetable.status.slice(1) : 'Open'}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </>
      );
    } else if (item.type === 'bids') {
      return (
        vegetable.status == "open" &&  <View style={styles.bidsContainer}>
          <Text style={styles.sectionTitle}>Bids</Text>
          
          {bidLoading ? (
            <View style={styles.bidLoadingContainer}>
              <ActivityIndicator size="small" color="#4CD964" />
              <Text style={styles.bidLoadingText}>Loading bids...</Text>
            </View>
          ) : bids.length === 0 ? (
            <View style={styles.noBidsContainer}>
              <Ionicons name="leaf-outline" size={40} color="#4CD964" />
              <Text style={styles.noBidsText}>No bids received yet</Text>
              <Text style={styles.noBidsSubtext}>Your crop is waiting for offers</Text>
              <TouchableOpacity 
                style={styles.shareCropButton}
                onPress={() => {
                  // You could implement share functionality here
                  Alert.alert("Share", "Share functionality would go here");
                }}
              >
                <Ionicons name="share-social-outline" size={16} color="white" />
                <Text style={styles.shareCropButtonText}>Share your crop</Text>
              </TouchableOpacity>
            </View>
          ) : (
            bids.map((bid, index) => (
              <View key={bid._id} style={styles.bidItem}>
                <View style={styles.bidHeader}>
                  <View style={styles.bidHeaderLeft}>
                    <Text style={styles.bidderName}>xxxxx...{bid.vendorId.slice(-5)}</Text>
                    <Text style={styles.bidTime}>{formatDate(bid.createdAt)}</Text>
                  </View>
                  {vegetable.status === 'open' || vegetable.status === 'pending' ? (
                    <TouchableOpacity 
                      style={styles.acceptButton} 
                      onPress={() => handleAcceptBid(bid)}
                    >
                      <Text style={styles.acceptButtonText}>Accept</Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.bidStatus}>
                      <Ionicons name="checkmark-circle" size={16} color="#4CD964" />
                      <Text style={styles.acceptedText}>Accepted</Text>
                    </View>
                  )}
                </View>
                
                <View style={styles.bidDetails}>
                  <View style={styles.bidDetail}>
                    <Text style={styles.bidDetailLabel}>Bid Price</Text>
                    <Text style={styles.bidPrice}>Rs {bid.bidPrice}/kg</Text>
                  </View>
                  
                  <View style={styles.bidDetail}>
                    <Text style={styles.bidDetailLabel}>Quantity</Text>
                    <Text style={styles.bidDetailValue}>{bid.quantity} kg</Text>
                  </View>
                  
                  {/* Show total value */}
                  <View style={styles.bidDetail}>
                    <Text style={styles.bidDetailLabel}>Total</Text>
                    <Text style={styles.bidIncrease}>
                      Rs {(bid.bidPrice * bid.quantity).toFixed(2)}
                    </Text>
                  </View>
                </View>
              </View>
            ))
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
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      </View>
      {
      vegetable.status == "sold" ? <View></View> : <AcceptBidModal 
        visible={modalVisible}
        bidData={selectedBid}
        onClose={() => setModalVisible(false)}
        onSubmit={onConfirmBid}
        vegetable={vegetable}
      />}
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
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 5,
  },
  vegetablePrice: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  baseLabel: {
    fontSize: 14,
    color: '#888',
    marginLeft: 8,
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
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  bidsContainer: {
    backgroundColor: 'white',
    padding: 16,
    paddingTop: 24,
    marginTop: 10,
    borderTopWidth: 1,
    borderColor: '#f0f0f0',
  },
  bidLoadingContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  bidLoadingText: {
    marginTop: 10,
    color: '#888',
  },
  noBidsContainer: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 24,
  },
  noBidsText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 15,
    color: '#333',
  },
  noBidsSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
    marginBottom: 20,
    textAlign: 'center',
  },
  shareCropButton: {
    flexDirection: 'row',
    backgroundColor: '#4CD964',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  shareCropButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  bidItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#4CD964',
  },
  bidHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bidHeaderLeft: {
    flex: 1,
  },
  bidderName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  bidTime: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  acceptButton: {
    backgroundColor: '#4CD964',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  acceptButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  bidStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  acceptedText: {
    color: '#4CD964',
    fontWeight: 'bold',
    marginLeft: 4,
  },
  bidDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
  },
  bidDetail: {
    alignItems: 'center',
    flex: 1,
  },
  bidDetailLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 4,
  },
  bidDetailValue: {
    fontSize: 15,
    fontWeight: '500',
  },
  bidPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  bidIncrease: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#f0a500',
  },
});

export default FarmerVegetableDetail;