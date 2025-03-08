import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Dimensions, FlatList, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

const vegetablesData = {
  'tomato': {
    id: 'tomato',
    name: 'Fresh Tomatoes',
    currentPrice: 'Rs80/kg',
    origin: 'Bardiya, Nepal',
    description: 'These premium farm-fresh tomatoes are locally grown without pesticides. They have a rich, sweet flavor perfect for salads, cooking, or making fresh sauces. Each tomato is handpicked at peak ripeness to ensure the best quality and taste.',
    quality: 'Premium Quality',
    nutrition: {
      calories: '18',
      protein: '0.9g',
      carbs: '3.9g',
      fat: '0.2g'
    },
    mediaGallery: [
      { id: '1', type: 'image', color: '#E8F5E9' },
      { id: '2', type: 'image', color: '#C8E6C9' },
      { id: '3', type: 'video' },
      { id: '4', type: 'image', color: '#A5D6A7' },
    ],
    bids: [
      { id: 1, vendorName: 'Fresh Farms', amount: 'Rs75/kg', time: '10:30 AM', isVerified: true },
      { id: 2, vendorName: 'Organic Greens', amount: 'Rs78/kg', time: '11:15 AM', isVerified: true },
      { id: 3, vendorName: 'City Market', amount: 'Rs72/kg', time: '12:45 PM', isVerified: false },
    ]
  },
  'spinach': {
    id: 'spinach',
    name: 'Green Spinach',
    currentPrice: 'Rs45/bunch',
    origin: 'Kathmandu, Nepal',
    description: 'Our organic spinach is hand-picked daily for maximum freshness. High in iron, vitamins, and antioxidants, this leafy green vegetable makes a nutritious addition to any meal. Perfect for salads, smoothies, or cooking.',
    quality: 'Organic',
    nutrition: {
      calories: '23',
      protein: '2.9g',
      carbs: '3.6g',
      fat: '0.4g'
    },
    mediaGallery: [
      { id: '1', type: 'image', color: '#E8F5E9' },
      { id: '2', type: 'image', color: '#C8E6C9' },
      { id: '3', type: 'image', color: '#A5D6A7' },
    ],
    bids: [
      { id: 1, vendorName: 'Green Valley', amount: 'Rs42/bunch', time: '09:45 AM', isVerified: true },
      { id: 2, vendorName: 'Mountain Farms', amount: 'Rs44/bunch', time: '10:30 AM', isVerified: true },
      { id: 3, vendorName: 'Local Harvest', amount: 'Rs40/bunch', time: '11:20 AM', isVerified: false },
    ]
  },
  'potato': {
    id: 'potato',
    name: 'Fresh Potatoes',
    currentPrice: 'Rs30/kg',
    origin: 'Pokhara, Nepal',
    description: 'Our farm-fresh potatoes are locally grown and carefully selected for quality. These versatile potatoes are perfect for boiling, mashing, roasting, or frying. Consistently sized for even cooking with a smooth texture and earthy flavor.',
    quality: 'Premium Quality',
    nutrition: {
      calories: '77',
      protein: '2.0g',
      carbs: '17.0g',
      fat: '0.1g'
    },
    mediaGallery: [
      { id: '1', type: 'image', color: '#FFECB3' },
      { id: '2', type: 'image', color: '#FFE082' },
      { id: '3', type: 'video' },
    ],
    bids: [
      { id: 1, vendorName: 'Hill Farms', amount: 'Rs28/kg', time: '08:30 AM', isVerified: true },
      { id: 2, vendorName: 'Valley Produce', amount: 'Rs29/kg', time: '09:45 AM', isVerified: true },
      { id: 3, vendorName: 'Fresh Markets', amount: 'Rs27/kg', time: '11:10 AM', isVerified: false },
    ]
  },
  'onion': {
    id: 'onion',
    name: 'Red Onions',
    currentPrice: 'Rs40/kg',
    origin: 'Chitwan, Nepal',
    description: 'Sweet and crispy red onions grown in the fertile soils of Chitwan. These onions have a mild, sweet flavor that adds depth to any dish. Perfect for salads, cooking, or pickling. Their vibrant color and distinctive taste make them a kitchen essential.',
    quality: 'Standard Quality',
    nutrition: {
      calories: '40',
      protein: '1.1g',
      carbs: '9.3g',
      fat: '0.1g'
    },
    mediaGallery: [
      { id: '1', type: 'image', color: '#FFCDD2' },
      { id: '2', type: 'image', color: '#EF9A9A' },
      { id: '3', type: 'image', color: '#E57373' },
    ],
    bids: [
      { id: 1, vendorName: 'River Farms', amount: 'Rs38/kg', time: '09:20 AM', isVerified: true },
      { id: 2, vendorName: 'Terai Produce', amount: 'Rs39/kg', time: '10:15 AM', isVerified: true },
      { id: 3, vendorName: 'Local Market', amount: 'Rs36/kg', time: '11:30 AM', isVerified: false },
    ]
  },
  'cucumber': {
    id: 'cucumber',
    name: 'Fresh Cucumber',
    currentPrice: 'Rs25/piece',
    origin: 'Dang, Nepal',
    description: 'Crisp and juicy cucumbers, grown using sustainable farming practices. Our cucumbers are harvested at the perfect stage for maximum freshness and flavor. Ideal for salads, sandwiches, or refreshing drinks. Hydrating and low in calories.',
    quality: 'Fresh Harvest',
    nutrition: {
      calories: '15',
      protein: '0.7g',
      carbs: '3.6g',
      fat: '0.1g'
    },
    mediaGallery: [
      { id: '1', type: 'image', color: '#C8E6C9' },
      { id: '2', type: 'image', color: '#A5D6A7' },
      { id: '3', type: 'video' },
    ],
    bids: [
      { id: 1, vendorName: 'Green Gardens', amount: 'Rs23/piece', time: '08:45 AM', isVerified: true },
      { id: 2, vendorName: 'Valley Fresh', amount: 'Rs24/piece', time: '09:30 AM', isVerified: true },
      { id: 3, vendorName: 'Local Harvest', amount: 'Rs22/piece', time: '10:50 AM', isVerified: false },
    ]
  }
};

const VegetableDetailsPage = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const vegetableId = params.id || 'tomato'; // Default to tomato if no ID provided
  
  // Get the vegetable details from our data
  const vegetable = vegetablesData[vegetableId] || vegetablesData.tomato;
  
  const [bidAmount, setBidAmount] = React.useState('');
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [bids, setBids] = React.useState(vegetable.bids || []);
  const flatListRef = React.useRef(null);
  
  const windowWidth = Dimensions.get('window').width;
  
  const submitBid = () => {
    if (bidAmount.trim() === '') return;
    
    const newBid = {
      id: bids.length + 1,
      vendorName: 'Your Farm',
      amount: `Rs${bidAmount}/kg`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isVerified: true,
      isYourBid: true
    };
    
    setBids([newBid, ...bids]);
    setBidAmount('');
  };
  
  // Render media item (image placeholder or video placeholder)
  const renderMediaItem = ({ item }) => {
    if (item.type === 'image') {
      return (
        <View style={[styles.mediaItem, {width: windowWidth}]}>
          <View 
            style={[styles.media, { backgroundColor: item.color }]}
          >
            <Text style={styles.placeholderText}>{vegetable.name} Image</Text>
          </View>
        </View>
      );
    } else if (item.type === 'video') {
      return (
        <View style={[styles.mediaItem, {width: windowWidth}]}>
          <View style={[styles.media, { backgroundColor: '#E0F2F1' }]}>
            <Text style={styles.placeholderText}>{vegetable.name} Video</Text>
            <View style={styles.videoIndicator}>
              <Text style={styles.videoIndicatorText}>▶</Text>
            </View>
          </View>
        </View>
      );
    }
    return null;
  };
  
  // Handle scroll to update active index
  const handleScroll = (event) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const newIndex = Math.floor(contentOffsetX / windowWidth);
    setActiveIndex(newIndex);
  };
  
  // Render pagination dots
  const renderPaginationDots = () => {
    return (
      <View style={styles.paginationContainer}>
        {vegetable.mediaGallery.map((_, index) => (
          <TouchableOpacity 
            key={index} 
            style={[
              styles.paginationDot, 
              index === activeIndex && styles.paginationDotActive
            ]}
            onPress={() => {
              setActiveIndex(index);
              flatListRef.current?.scrollToIndex({
                index,
                animated: true
              });
            }}
          />
        ))}
      </View>
    );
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
        {/* Swipable Media Gallery */}
        <View style={styles.mediaGalleryContainer}>
          <FlatList
            ref={flatListRef}
            data={vegetable.mediaGallery}
            renderItem={renderMediaItem}
            keyExtractor={item => item.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            onMomentumScrollEnd={handleScroll}
          />
          {renderPaginationDots()}
        </View>

        {/* Vegetable Details */}
        <View style={styles.detailsContainer}>
          <View style={styles.nameAndPriceRow}>
            <Text style={styles.vegetableName}>{vegetable.name}</Text>
            <View style={styles.currentPriceContainer}>
              <Text style={styles.currentPriceLabel}>Current Price</Text>
              <Text style={styles.currentPrice}>{vegetable.currentPrice}</Text>
            </View>
          </View>

          <View style={styles.originContainer}>
            <Text style={styles.originText}>Origin: {vegetable.origin}</Text>
            <View style={styles.qualityBadge}>
              <Text style={styles.qualityText}>{vegetable.quality}</Text>
            </View>
          </View>

          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionTitle}>Description</Text>
            <Text style={styles.descriptionText}>
              {vegetable.description}
            </Text>
          </View>

          <View style={styles.nutritionContainer}>
            <Text style={styles.nutritionTitle}>Nutrition Facts (per 100g)</Text>
            <View style={styles.nutritionRow}>
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionValue}>{vegetable.nutrition.calories}</Text>
                <Text style={styles.nutritionLabel}>Calories</Text>
              </View>
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionValue}>{vegetable.nutrition.protein}</Text>
                <Text style={styles.nutritionLabel}>Protein</Text>
              </View>
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionValue}>{vegetable.nutrition.carbs}</Text>
                <Text style={styles.nutritionLabel}>Carbs</Text>
              </View>
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionValue}>{vegetable.nutrition.fat}</Text>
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
  // Media gallery styles
  mediaGalleryContainer: {
    width: '100%',
    height: 250,
    backgroundColor: 'white',
    marginBottom: 15,
  },
  mediaItem: {
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  media: {
    width: '80%',
    height: '80%',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#555',
    fontWeight: '500',
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: '#4CD964',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  videoIndicator: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoIndicatorText: {
    color: 'white',
    fontSize: 18,
  },
  // Details section styles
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
  // Bidding section styles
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
  // Bottom action buttons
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