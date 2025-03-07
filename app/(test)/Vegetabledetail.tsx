import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

const VegetableDetailsPage = () => {
  const router = useRouter();
  const [bidAmount, setBidAmount] = useState('');
  const [bids, setBids] = useState([
    { id: 1, vendorName: 'Fresh Farms', amount: '₹75/kg', time: '10:30 AM', isVerified: true },
    { id: 2, vendorName: 'Organic Greens', amount: '₹78/kg', time: '11:15 AM', isVerified: true },
    { id: 3, vendorName: 'City Market', amount: '₹72/kg', time: '12:45 PM', isVerified: false },
  ]);
 

  const submitBid = () => {
    if (bidAmount.trim() === '') return;
    
    const newBid = {
      id: bids.length + 1,
      vendorName: 'Your Farm',
      amount: `Rs${bidAmount}/kg`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isVerified: true,
      isYourBid: true  // Flag to identify user's own bids
    };
    
    setBids([newBid, ...bids]);
    setBidAmount('');
  };

  return (
    <SafeAreaView style={styles.container}>
    <View>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Vegetable Details</Text>
        <View style={styles.placeholderView} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Vegetable Image */}
        <View style={styles.vegetableImageContainer}>
          <View style={styles.vegetableImage} />
        </View>

        {/* Vegetable Details */}
        <View style={styles.detailsContainer}>
          <View style={styles.nameAndPriceRow}>
            <Text style={styles.vegetableName}>Fresh Tomatoes</Text>
            <View style={styles.currentPriceContainer}>
              <Text style={styles.currentPriceLabel}>Current Price</Text>
              <Text style={styles.currentPrice}>Rs80/kg</Text>
            </View>
          </View>

          <View style={styles.originContainer}>
            <Text style={styles.originText}>Origin: Nashik, Maharashtra</Text>
            <View style={styles.qualityBadge}>
              <Text style={styles.qualityText}>Premium Quality</Text>
            </View>
          </View>

          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionTitle}>Description</Text>
            <Text style={styles.descriptionText}>
              These premium farm-fresh tomatoes are locally grown without pesticides. 
              They have a rich, sweet flavor perfect for salads, cooking, or making fresh sauces. 
              Each tomato is handpicked at peak ripeness to ensure the best quality and taste.
            </Text>
          </View>

          <View style={styles.nutritionContainer}>
            <Text style={styles.nutritionTitle}>Nutrition Facts (per 100g)</Text>
            <View style={styles.nutritionRow}>
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionValue}>18</Text>
                <Text style={styles.nutritionLabel}>Calories</Text>
              </View>
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionValue}>0.9g</Text>
                <Text style={styles.nutritionLabel}>Protein</Text>
              </View>
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionValue}>3.9g</Text>
                <Text style={styles.nutritionLabel}>Carbs</Text>
              </View>
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionValue}>0.2g</Text>
                <Text style={styles.nutritionLabel}>Fat</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Vendor Bidding Section */}
        <View style={styles.biddingContainer}>
          <Text style={styles.biddingTitle}>Vendor Bidding</Text>
          <Text style={styles.biddingSubtitle}>Place your bid as a vendor</Text>

          <View style={styles.bidInputContainer}>
            <TextInput
              style={styles.bidInput}
              placeholder="Enter your price (Rs/kg)"
              value={bidAmount}
              onChangeText={setBidAmount}
              keyboardType="numeric"
            />
            <TouchableOpacity style={styles.bidButton} onPress={submitBid}>
              <Text style={styles.bidButtonText}>Place Bid</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.bidsListContainer}>
            <Text style={styles.bidsListTitle}>Recent Bids</Text>
            
            {bids.map((bid) => (
              <View key={bid.id} style={styles.bidItem}>
                <View style={styles.bidVendorInfo}>
                  <Text style={styles.bidVendorName}>{bid.vendorName}</Text>
                  {bid.isVerified && (
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedText}>✓</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.bidAmount, bid.isYourBid ? styles.yourBidAmount : null]}>
                  {bid.amount}
                  {bid.isYourBid && " (Your Bid)"}
                </Text>
                <Text style={styles.bidTime}>{bid.time}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Buttons */}
      <View style={styles.bottomActions}>
        <TouchableOpacity style={styles.contactButton}>
          <Text style={styles.contactButtonText}>Contact Farmer</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buyNowButton}>
          <Text style={styles.buyNowButtonText}>Buy at Current Price</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'white',
    elevation: 2,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  placeholderView: {
    width: 40,
  },
  vegetableImageContainer: {
    width: '100%',
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    marginBottom: 15,
  },
  vegetableImage: {
    width: '80%',
    height: '80%',
    backgroundColor: '#E8F5E9',
    borderRadius: 20,
  },
  detailsContainer: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 15,
    marginBottom: 15,
  },
  nameAndPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  vegetableName: {
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
  },
  currentPriceContainer: {
    alignItems: 'flex-end',
  },
  currentPriceLabel: {
    fontSize: 12,
    color: '#888',
  },
  currentPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  originContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  originText: {
    fontSize: 14,
    color: '#555',
  },
  qualityBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  qualityText: {
    color: '#4CD964',
    fontSize: 12,
    fontWeight: 'bold',
  },
  descriptionContainer: {
    marginBottom: 15,
  },
  descriptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  descriptionText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  nutritionContainer: {
    marginBottom: 5,
  },
  nutritionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  nutritionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  nutritionItem: {
    alignItems: 'center',
  },
  nutritionValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  nutritionLabel: {
    fontSize: 12,
    color: '#888',
  },
  biddingContainer: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 15,
    marginBottom: 80,
  },
  biddingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  biddingSubtitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 15,
  },
  bidInputContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  bidInput: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 15,
    marginRight: 10,
    backgroundColor: '#f9f9f9',
  },
  bidButton: {
    backgroundColor: '#4CD964',
    borderRadius: 10,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  bidButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  bidsListContainer: {
    marginTop: 10,
  },
  bidsListTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  bidItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  bidVendorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  bidVendorName: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  verifiedBadge: {
    backgroundColor: '#E8F5E9',
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 5,
  },
  verifiedText: {
    color: '#4CD964',
    fontSize: 12,
    fontWeight: 'bold',
  },
  bidAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  yourBidAmount: {
    color: '#FF8C00',  // Orange color to highlight your bids
  },
  bidTime: {
    fontSize: 12,
    color: '#888',
    marginLeft: 10,
  },
  bottomActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 15,
    elevation: 10,
  },
  contactButton: {
    flex: 1,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4CD964',
    borderRadius: 10,
    marginRight: 10,
  },
  contactButtonText: {
    color: '#4CD964',
    fontWeight: 'bold',
  },
  buyNowButton: {
    flex: 2,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#4CD964',
    borderRadius: 10,
  },
  buyNowButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default VegetableDetailsPage;

// import React, { useState, useEffect } from 'react';
// import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';

// const VegetableDetailsPage = () => {
//   // State to store bids data
//   const [bids, setBids] = useState([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState(null);
  
//   // Fetch bids data
//   const fetchBids = async () => {
//     try {
//       setIsLoading(true);
//       const response = await fetch('/api/bids');
//       const data = await response.json();
//       setBids(data);
//       setError(null);
//     } catch (err) {
//       console.error('Error fetching bids:', err);
//       setError('Failed to load bids. Please try again.');
//     } finally {
//       setIsLoading(false);
//     }
//   };
  
//   // Delete bid function
//   const deleteBid = async (bidId) => {
//     try {
//       setIsLoading(true);
//       const response = await fetch(`/api/bids/${bidId}`, {
//         method: 'DELETE',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//       });
      
//       if (!response.ok) {
//         throw new Error('Failed to delete bid');
//       }
      
//       // After successful deletion, refresh the bids list
//       fetchBids();
//       Alert.alert('Success', 'Your bid has been deleted successfully');
//     } catch (err) {
//       console.error('Error deleting bid:', err);
//       Alert.alert('Error', 'Failed to delete bid. Please try again.');
//     } finally {
//       setIsLoading(false);
//     }
//   };
  
//   // Load bids on component mount
//   useEffect(() => {
//     fetchBids();
//   }, []);
  
//   // DeleteBidButton component
//   const DeleteBidButton = ({ bid }) => {
//     const [isDeleting, setIsDeleting] = useState(false);
    
//     const handleDeleteBid = async () => {
//       try {
//         setIsDeleting(true);
//         await deleteBid(bid.id);
//       } finally {
//         setIsDeleting(false);
//       }
//     };
    
//     // Only show delete option for user's own bids
//     if (!bid.isYourBid) return null;
    
//     return (
//       <TouchableOpacity 
//         style={styles.deleteBidButton}
//         onPress={() => {
//           Alert.alert(
//             'Confirm Deletion',
//             'Are you sure you want to delete your bid?',
//             [
//               { text: 'Cancel', style: 'cancel' },
//               { text: 'Delete', style: 'destructive', onPress: handleDeleteBid }
//             ]
//           );
//         }}
//         disabled={isDeleting}
//       >
//         <Text style={styles.deleteBidButtonText}>
//           {isDeleting ? 'Deleting...' : 'Delete Bid'}
//         </Text>
//       </TouchableOpacity>
//     );
//   };
  
//   // Main render function
//   return (
//     <ScrollView>
//       <View>
//         {isLoading && !bids.length ? (
//           <Text style={styles.loadingText}>Loading bids...</Text>
//         ) : error ? (
//           <Text style={styles.errorText}>{error}</Text>
//         ) : (
//           bids.map((bid) => (
//             <View key={bid.id} style={styles.bidVendorInfo}>
//               <Text style={styles.bidVendorName}>{bid.vendorName}</Text>
//               {bid.isVerified && (
//                 <View style={styles.verifiedBadge}>
//                   <Text style={styles.verifiedText}>✓</Text>
//                 </View>
//               )}
//               </View>
//           ))
//         )}
//       </View>

//       {/* Bids Display Section */}
//       {!isLoading && bids.map((bid) => (
//         <View key={bid.id}>
//           <Text style={[styles.bidAmount, bid.isYourBid ? styles.yourBidAmount : null]}>
//             {bid.amount}
//             {bid.isYourBid && " (Your Bid)"}
//           </Text>
//           {bid.isYourBid && <DeleteBidButton bid={bid} />}
//           <Text style={styles.bidTime}>{bid.time}</Text>
//         </View>
//       ))}

//       {/* Bottom Action Buttons */}
//       <View style={styles.bottomActions}>
//         <TouchableOpacity style={styles.contactButton}>
//           <Text style={styles.contactButtonText}>Contact Farmer</Text>
//         </TouchableOpacity>
        
//         <TouchableOpacity style={styles.placeBidButton} onPress={() => Alert.alert('Place Bid', 'Enter your bid amount')}>
//           <Text style={styles.placeBidButtonText}>Place Bid</Text>
//         </TouchableOpacity>
//       </View>
//     </ScrollView>
//   );
// };

// // Styles for the component
// const styles = {
//   // Existing styles
//   bidVendorInfo: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 8,
//   },
//   bidVendorName: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginRight: 8,
//   },
//   verifiedBadge: {
//     backgroundColor: '#4CAF50',
//     borderRadius: 12,
//     width: 24,
//     height: 24,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   verifiedText: {
//     color: 'white',
//     fontWeight: 'bold',
//     fontSize: 14,
//   },
//   bidAmount: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     marginBottom: 4,
//   },
//   yourBidAmount: {
//     color: '#1890ff', // Highlight user's own bid
//   },
//   bidTime: {
//     fontSize: 14,
//     color: '#888',
//     marginBottom: 16,
//   },
//   bottomActions: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     padding: 16,
//     borderTopWidth: 1,
//     borderTopColor: '#eee',
//     marginTop: 20,
//   },
//   contactButton: {
//     backgroundColor: '#4CAF50',
//     paddingVertical: 12,
//     paddingHorizontal: 16,
//     borderRadius: 8,
//   },
//   contactButtonText: {
//     color: 'white',
//     fontWeight: 'bold',
//   },
//   placeBidButton: {
//     backgroundColor: '#1890ff',
//     paddingVertical: 12,
//     paddingHorizontal: 16,
//     borderRadius: 8,
//   },
//   placeBidButtonText: {
//     color: 'white',
//     fontWeight: 'bold',
//   },
//   loadingText: {
//     textAlign: 'center',
//     margin: 20,
//     fontSize: 16,
//   },
//   errorText: {
//     textAlign: 'center',
//     margin: 20,
//     color: 'red',
//     fontSize: 16,
//   },
  
//   // New styles for delete bid button
//   deleteBidButton: {
//     backgroundColor: '#ff4d4f',
//     padding: 8,
//     borderRadius: 4,
//     marginTop: 4,
//     marginBottom: 12,
//     alignSelf: 'flex-start',
//   },
//   deleteBidButtonText: {
//     color: 'white',
//     fontWeight: 'bold',
//     fontSize: 14,
//   },
// };

// export default VegetableDetailsPage;