import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';

const CropBidding = ({ cropId, currentPrice, onBidPlaced, userId }) => {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  // IP address from the provided data
  const BASE_URL = 'http://192.168.137.215:3000';

  useEffect(() => {
    fetchBids();
  }, [cropId]);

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

  const handlePlaceBid = async () => {
    // Validate bid amount
    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Invalid Bid', 'Please enter a valid bid amount');
      return;
    }

    if (amount <= currentPrice) {
      Alert.alert('Invalid Bid', `Your bid must be higher than the current price: Rs ${currentPrice}`);
      return;
    }

    // Also check if it's higher than the highest bid
    if (bids.length > 0 && amount <= bids[0].bidPrice) {
      Alert.alert('Invalid Bid', `Your bid must be higher than the current highest bid: Rs ${bids[0].bidPrice}`);
      return;
    }

    setSubmitting(true);
    try {
      const bidData = {
        cropId,
        bidPrice: amount,
        vendorId: userId || "user123" // Use provided userId or fallback
      };

      console.log('Placing bid:', bidData);
      
      const response = await fetch(`${BASE_URL}/api/bids/place`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bidData),
      });

      const result = await response.json();
      
      if (result.success) {
        // Call the callback to notify parent component
        if (onBidPlaced) {
          onBidPlaced(amount);
        }
        
        // Add the new bid to the list and sort
        await fetchBids(); // Refresh bids from server
        setBidAmount('');
        Alert.alert('Success', 'Your bid has been placed successfully!');
      } else {
        Alert.alert('Error', result.message || 'Failed to place bid. Please try again.');
      }
    } catch (error) {
      console.log('Error placing bid:', error.message);
      Alert.alert('Error', 'Failed to place bid. Please try again.');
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

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Make an Offer</Text>
      
      <View style={styles.bidInputContainer}>
        <Text style={styles.rupeeSymbol}>Rs</Text>
        <TextInput
          style={styles.bidInput}
          value={bidAmount}
          onChangeText={setBidAmount}
          placeholder="Enter your bid amount"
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
      
      <View style={styles.bidInfoContainer}>
        <Text style={styles.infoText}>
          Base price: Rs {currentPrice}
        </Text>
        {bids.length > 0 && (
          <Text style={styles.highestBidText}>
            Current highest bid: Rs {currentHighestBid}
          </Text>
        )}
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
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
});

export default CropBidding;