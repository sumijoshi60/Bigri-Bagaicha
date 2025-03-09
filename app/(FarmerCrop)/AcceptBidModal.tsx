import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { height } = Dimensions.get('window');

const AcceptBidModal = ({ visible, onClose, bidData, onSubmit, vegetable }) => {
  // Fixed values - all fields are pre-filled and non-editable
  const bidPrice = bidData?.bidPrice?.toString() || '';
  const quantity = bidData?.quantity?.toString() || '';
  const transportationCost = '3000'; // Fixed at 3000 Rs
  const deliveryDate = new Date();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Calculate total revenue
  const totalRevenue = 
    (parseFloat(bidPrice) || 0) * (parseFloat(quantity) || 0) - 
    (parseFloat(transportationCost) || 0);

  // Animation for sliding up
  const slideAnim = useRef(new Animated.Value(height)).current;

  useEffect(() => {
    if (visible) {
      // Slide up animation
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      // Slide down animation
      Animated.timing(slideAnim, {
        toValue: height,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleSubmit = async () => {
    if (!bidPrice || !quantity) {
      Alert.alert('Error', 'Bid data is incomplete');
      return;
    }

    if (parseFloat(bidPrice) <= 0 || parseFloat(quantity) <= 0) {
      Alert.alert('Error', 'Price and quantity must be greater than zero');
      return;
    }

    // Extract all required fields based on the error message
    const orderData = {
      farmerId: vegetable?.farmerId || '',
      vendorId: bidData?.vendorId || '',
      cropId: vegetable?._id || '',
      bidId: bidData?._id || '',
      quantity: parseFloat(quantity),
      finalPrice: parseFloat(bidPrice),
      transportationCost: parseFloat(transportationCost),
      deliveryDate: deliveryDate.toISOString(),
      totalRevenue
    };

    // Check if all required fields are present
    const requiredFields = ['farmerId', 'vendorId', 'cropId', 'bidId', 'quantity', 'finalPrice', 'transportationCost', 'deliveryDate'];
    const missingFields = requiredFields.filter(field => !orderData[field]);
    
    if (missingFields.length > 0) {
      Alert.alert('Error', `Missing required fields: ${missingFields.join(', ')}`);
      return;
    }

    try {
      setIsSubmitting(true);
      
      console.log('Sending order data:', JSON.stringify(orderData));
      
      // Send data to API endpoint
      const response = await fetch('http://192.168.137.215:3000/api/order-confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      const responseText = await response.text();
      console.log('API Response:', responseText);
      
      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch (e) {
        console.error('Error parsing response:', e);
        throw new Error(`Server response is not valid JSON: ${responseText}`);
      }

      if (!response.ok) {
        throw new Error(responseData.message || `Failed with status: ${response.status}`);
      }
      
      // Call the onSubmit callback with the data and response
      onSubmit(orderData, responseData);
      
      Alert.alert('Success', 'Bid accepted successfully');
      onClose(); // Close the modal after successful submission
    } catch (error) {
      console.error('Error submitting order:', error);
      Alert.alert('Error', `Failed to submit order: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!visible) return null;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.overlayContainer}
    >
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      />
      <Animated.View
        style={[
          styles.modalContainer,
          { transform: [{ translateY: slideAnim }] }
        ]}
      >
        <View style={styles.handleContainer}>
          <View style={styles.handle} />
        </View>
        
        <ScrollView style={styles.scrollContent}>
          <Text style={styles.modalTitle}>Accept Bid</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Bid Price (per kg)</Text>
            <View style={styles.readOnlyField}>
              <Text style={styles.readOnlyText}>Rs {bidPrice}</Text>
            </View>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Quantity (kg)</Text>
            <View style={styles.readOnlyField}>
              <Text style={styles.readOnlyText}>{quantity}</Text>
            </View>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Transportation Cost</Text>
            <View style={styles.readOnlyField}>
              <Text style={styles.readOnlyText}>Rs {transportationCost}</Text>
            </View>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Delivery Date</Text>
            <View style={styles.readOnlyField}>
              <Text style={styles.readOnlyText}>{formatDate(deliveryDate)}</Text>
              <Ionicons name="calendar-outline" size={20} color="#4CD964" />
            </View>
          </View>
          
          <View style={styles.summaryContainer}>
            <Text style={styles.summaryLabel}>Total Revenue:</Text>
            <Text style={styles.summaryValue}>
              Rs {totalRevenue.toFixed(2)}
            </Text>
          </View>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
              disabled={isSubmitting}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.acceptButton, isSubmitting && styles.disabledButton]}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text style={styles.acceptButtonText}>Confirm & Accept</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </Animated.View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    zIndex: 1000,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 24,
    maxHeight: height * 0.8,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#e0e0e0',
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: '#555',
    fontWeight: '500',
  },
  readOnlyField: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f0f0f0', // Slightly darker to indicate read-only
  },
  readOnlyText: {
    fontSize: 16,
    color: '#555',
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#e3f9e5',
    borderRadius: 12,
    padding: 16,
    marginVertical: 16,
  },
  summaryLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f7f7f7',
    borderRadius: 12,
    paddingVertical: 14,
    marginRight: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  },
  acceptButton: {
    flex: 2,
    backgroundColor: '#4CD964',
    borderRadius: 12,
    paddingVertical: 14,
    marginLeft: 8,
    alignItems: 'center',
  },
  acceptButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#a8e9b8', // Lighter green when disabled
  },
});

export default AcceptBidModal;