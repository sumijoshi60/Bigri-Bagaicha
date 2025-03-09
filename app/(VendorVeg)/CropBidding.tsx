import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';

const CropBidding = ({  cropId, currentPrice, onBidPlaced, userId, minQuantity, maxQuantity }) => {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState('');
  const [quantity, setQuantity] = useState(''); // Initialize as empty string for better input handling
  const [submitting, setSubmitting] = useState(false);
  const [totalBidAmount, setTotalBidAmount] = useState(0);
  const vendorId = '67cbd2b2949771f22e87e08d';

  // IP address from the provided data
  const BASE_URL = 'http://192.168.137.215:3000';

  useEffect(() => {
    fetchBids();
    // Initialize quantity to minQuantity when component mounts
    if (minQuantity) {
      setQuantity(minQuantity.toString());
    }
  }, [cropId, minQuantity]);

  // Calculate total bid amount when bidAmount or quantity changes
  useEffect(() => {
    if (bidAmount && !isNaN(parseFloat(bidAmount)) && quantity && !isNaN(parseFloat(quantity))) {
      const total = parseFloat(bidAmount) * parseFloat(quantity);
      setTotalBidAmount(total);
    } else {
      setTotalBidAmount(0);
    }
  }, [bidAmount, quantity]);

  const fetchBids = async () => {
    setLoading(true);
    try {
      console.log(`Fetching bids for crop ID: ${cropId}`);
      const response = await fetch(`${BASE_URL}/api/get-all-bids-by-crop-id/${cropId}`);
      
      if (!response.ok) {
        console.log(`Server error: ${response.status}`);
        setBids([]);
        setLoading(false);
        return;
      }
      
      const result = await response.json();
      console.log('Bid data received:', result);
      
      if (result.success && Array.isArray(result.data)) {
        console.log(`Successfully loaded ${result.data.length} bids`);
        // Sort bids by bidPrice in descending order
        const sortedBids = result.data.sort((a, b) => b.bidPrice - a.bidPrice);
        setBids(sortedBids);
      } else {
        console.log('API returned success: false or no data');
        setBids([]);
      }
    } catch (error) {
      console.log('Error fetching bids:', error.message);
      setBids([]);
    } finally {
      setLoading(false);
    }
  };

  const incrementQuantity = () => {
    // Handle cases where quantity might be a string or empty
    const currentQuantity = parseInt(quantity, 10) || minQuantity;
    // Make sure we don't exceed the max quantity
    setQuantity(
      currentQuantity < maxQuantity 
        ? (currentQuantity + 1).toString() 
        : maxQuantity.toString()
    );
  };
  
  const decrementQuantity = () => {
    // Handle cases where quantity might be a string or empty
    const currentQuantity = parseInt(quantity, 10) || minQuantity;
    // Make sure we don't go below the min quantity
    setQuantity(
      currentQuantity > minQuantity 
        ? (currentQuantity - 1).toString() 
        : minQuantity.toString()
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
      setQuantity(minQuantity.toString());
      return;
    }
    
    const numQuantity = parseInt(quantity, 10);
    
    // Ensure quantity is within valid range between minQuantity and maxQuantity
    if (numQuantity < minQuantity) {
      setQuantity(minQuantity.toString());
    } else if (numQuantity > maxQuantity) {
      setQuantity(maxQuantity.toString());
    }
  };

  const handlePlaceBid = async () => {
    // Validate bid amount
    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Invalid Bid', 'Please enter a valid bid amount');
      return;
    }

    setSubmitting(true);
    
    try {
      // Prepare the bid data
      const bidData = {
        cropId: cropId,
        quantity: quantity,
        bidPrice: amount
      };
      
      // Make the API call to place the bid
      const response = await fetch(`${BASE_URL}/api/bid-place-by-vendor/${vendorId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bidData),
      });
      
      const result = await response.json();
      
      if (response.ok && result.success) {
        // Bid placed successfully
        Alert.alert('Success', 'Your bid has been placed successfully!');
        setBidAmount(''); // Clear the bid input
        
        // Refresh the bids list
        fetchBids();
        
        // Call the callback if provided
        if (onBidPlaced) {
          onBidPlaced(amount);
        }
      } else {
        // Handle API error
        Alert.alert('Error', result.message || 'Failed to place bid. Please try again.');
      }
    } catch (error) {
      console.error('Error placing bid:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  // Function to mask a bidder ID, showing only the last 5 digits
  const maskBidderId = (id) => {
    if (!id) return 'xxxxx';
    
    // Convert to string if it's not already
    const idStr = String(id);
    // Otherwise, mask all but the last 5 characters
    const visiblePart = idStr.slice(-5);
    
    return 'xxxxx...' + visiblePart;
  };

  // This function renders a bid item with masked bidder ID
  const renderBidItem = (bid) => {
    // Based on your API response format from the screenshots
    const amount = bid.bidPrice || 0;
    
    // Get the vendor ID (could be in various formats based on your API)
    let vendorId = bid.vendorId;
    if (typeof vendorId === 'object') {
      // If vendorId is an object, try to get the phone or _id property
      vendorId = vendorId.phone || vendorId._id || 'Anonymous';
    } else if (!vendorId) {
      vendorId = 'Anonymous';
    }
    
    // Mask the vendor ID
    const maskedId = maskBidderId(vendorId);
    
    const bidTime = bid.createdAt || new Date().toISOString();
    
    return (
      <View key={bid._id || Math.random().toString()} style={styles.bidItem}>
        <View style={styles.bidInfo}>
          <Text style={styles.bidderName}>{maskedId}</Text>
          <Text style={styles.bidTime}>{formatDate(bidTime)}</Text>
        </View>
        <Text style={styles.bidAmount}>Rs {amount}</Text>
      </View>
    );
  };

  // Calculate current highest bid
  const currentHighestBid = bids.length > 0 ? bids[0].bidPrice : currentPrice;
  
  // Get the current quantity as a number for calculations
  const currentQuantityNum = parseInt(quantity, 10) || minQuantity;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Make an Offer</Text>
      
      {/* Quantity Selector moved from VegetableDetail */}
      <View style={styles.quantityContainer}>
        <Text style={styles.sectionTitle}>Select Quantity</Text>
        <View style={styles.quantityInputContainer}>
          <TouchableOpacity 
            onPress={decrementQuantity} 
            style={styles.quantityButton}
            disabled={currentQuantityNum <= minQuantity}
          >
            <Text style={[styles.quantityButtonText, currentQuantityNum <= minQuantity && styles.disabledText]}>-</Text>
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
            disabled={currentQuantityNum >= maxQuantity}
          >
            <Text style={[styles.quantityButtonText, currentQuantityNum >= maxQuantity && styles.disabledText]}>+</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.quantityLimit}>
          Required: Minimum {minQuantity} kg, Maximum {maxQuantity} kg
        </Text>
      </View>
      
      <View style={styles.bidInputContainer}>
        <Text style={styles.rupeeSymbol}>Rs</Text>
        <TextInput
          style={styles.bidInput}
          value={bidAmount}
          onChangeText={setBidAmount}
          placeholder="Enter your bid amount per kg"
          keyboardType="numeric"
          placeholderTextColor="#999"
        />
        <TouchableOpacity 
          style={[styles.bidButton, submitting && styles.disabledButton]} 
          onPress={handlePlaceBid}
          disabled={submitting || !bidAmount}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text style={styles.bidButtonText}>Place Bid</Text>
          )}
        </TouchableOpacity>
      </View>
      
      {/* Display the selected quantity */}
      {/* <View style={styles.quantityInfoContainer}>
        <Text style={styles.infoText}>Selected quantity: {quantity} kg</Text>
        {totalBidAmount > 0 && (
          <Text style={styles.totalBidText}>
            Total offer amount: Rs {totalBidAmount.toFixed(2)}
          </Text>
        )}
      </View> */}
      
      <View style={styles.bidInfoContainer}>
        <Text style={styles.infoText}>
          Base price: Rs {currentPrice}/kg
        </Text>
        {bids.length > 0 && (
          <Text style={styles.highestBidText}>
            Current highest bid: Rs {currentHighestBid}/kg
          </Text>
        )}
      </View>

      <View style={styles.quantityInfoContainer}>
          <View style={styles.totalPriceContainer}>
            <Text style={styles.totalPriceLabel}>Total Price:</Text>
            <Text style={styles.totalPriceValue}>Rs {totalBidAmount.toFixed(2)}</Text>
          </View>
      </View>
      
      <View style={styles.divider} />
      
      <Text style={styles.sectionTitle}>Bid History ({bids.length})</Text>
      
      {loading ? (
        <ActivityIndicator size="small" color="#4CD964" style={styles.loader} />
      ) : bids.length > 0 ? (
        <View style={styles.bidsContainer}>
          {bids.map(bid => renderBidItem(bid))}
        </View>
      ) : (
        <View style={styles.noBidsContainer}>
          <Text style={styles.noBidsText}>No bids yet. Be the first to make an offer!</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // Original CropBidding styles
  container: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
  },

  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  // Quantity styles moved from VegetableDetail
  quantityContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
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
  // Original CropBidding styles
  bidInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  rupeeSymbol: {
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 5,
  },
  bidInput: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  bidButton: {
    backgroundColor: '#4CD964',
    height: 50,
    paddingHorizontal: 20,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  disabledButton: {
    backgroundColor: '#a8e4b0',
  },
  bidButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  quantityInfoContainer: {
    marginBottom: 10,
    padding: 10,
    backgroundColor: '#f0f9f0',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#4CD964',
  },
  totalBidText: {
    fontSize: 15,
    color: '#4CD964',
    fontWeight: 'bold',
    marginTop: 5,
  },
  bidInfoContainer: {
    marginBottom: 15,
  },
  infoText: {
    fontSize: 13,
    color: '#888',
  },
  highestBidText: {
    fontSize: 14,
    color: '#4CD964',
    fontWeight: 'bold',
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 15,
  },
  loader: {
    marginVertical: 20,
  },
  bidsContainer: {
    marginTop: 5,
  },
  bidItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  bidInfo: {
    flex: 1,
  },
  bidderName: {
    fontSize: 15,
    fontWeight: '500',
  },
  bidTime: {
    fontSize: 12,
    color: '#888',
    marginTop: 3,
  },
  bidAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  noBidsContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
  },
  noBidsText: {
    color: '#888',
    textAlign: 'center',
    fontSize: 14,
  },
  totalPriceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  totalPriceLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  totalPriceValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CD964',
  },
});

export default CropBidding;