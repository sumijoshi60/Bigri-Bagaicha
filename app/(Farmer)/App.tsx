import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const App = () => {
  const router = useRouter();
  const [vegetables, setVegetables] = useState([]);
  const [vendorName, setVendorName] = useState('');
  const [vendorImage, setVendorImage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVegetables();
    fetchVendorDetails();
  }, []);

  const fetchVegetables = async () => {
    try {
      const response = await fetch('http://192.168.137.215:3000/api/crops-get/67cbc52aa7625831ac0d3f3f');
      const data = await response.json();
      if (data.success) {
        setVegetables(data.data);
      } else {
        console.error('Failed to fetch vegetables:', data.message);
      }
    } catch (error) {
      console.error('Error fetching vegetables:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVendorDetails = async () => {
    try {
      const response = await fetch('http://192.168.137.215:3000/api/vendor-get/67cbd2b2949771f22e87e08d');
      const data = await response.json();
      if (data.success) {
        setVendorName(data.data.vendorName);
        setVendorImage(data.data.profileImage); // Assuming 'profileImage' contains the image URL
      } else {
        console.error('Failed to fetch vendor details:', data.message);
      }
    } catch (error) {
      console.error('Error fetching vendor details:', error);
    }
  };

  const renderFeaturedItems = () => {
    // Filter out some items for the featured section or use all
    const featuredVegetables = vegetables.slice(0, 3);
    
    return featuredVegetables.map((item, index) => (
      <View key={item._id} style={styles.featuredItem}>
        {item.images && item.images.length > 0 ? (
          <Image 
            source={{ uri: item.images[0] }} 
            style={styles.featuredImage} 
            resizeMode="cover"
          />
        ) : (
          <View style={styles.featuredImage} />
        )}
        <Text style={styles.featuredName}>{item.name}</Text>
        <Text style={styles.featuredPrice}>Rs {item.basePrice}/kg</Text>
      </View>
    ));
  };

  const renderProductItems = () => {
    return vegetables.map((item) => (
      <TouchableOpacity 
        key={item._id} 
        style={styles.productItem} 
        onPress={() => router.push({
          pathname: '/(VendorVeg)/Vegetabledetail',
          params: { id: item._id }
        })}
      >
        <View style={styles.productImageContainer}>
          {item.images && item.images.length > 0 ? (
            <Image 
              source={{ uri: item.images[0] }} 
              style={styles.productImage} 
              resizeMode="cover"
            />
          ) : (
            <View style={styles.productImage} />
          )}
        </View>
        <View style={styles.productDetails}>
          <Text style={styles.productName}>{item.name}</Text>
          <Text style={styles.productDescription}>
            {`Quantity: ${item.quantity} kg • Harvested: ${new Date(item.harvestDate).toLocaleDateString()}`}
          </Text>
          <View style={styles.productPriceContainer}>
            <Text style={styles.productPrice}>Rs {item.basePrice}/kg</Text>
            <View style={styles.addToCartButton}>
              <Text style={styles.addToCartText}>+</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    ));
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{flex: 1}}>
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.push('/profile')}>
              <View style={styles.profileContainer}>
                <View style={styles.profileImage}><Image source={{ uri: vendorImage }} style={styles.profileImage} resizeMode="cover" /></View>
                <View style={styles.profileInfo}>
                  <Text style={styles.profileName}>{vendorName || 'Loading...'}</Text>
                  <Text style={styles.profileId}>ID: 123456</Text>
                </View>
              </View>
            </TouchableOpacity>
            <View style={styles.iconContainer}>
              <View style={styles.squareIcon} />
              <View style={styles.notificationIcon} />
            </View>
          </View>

          <View style={styles.featuredSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Featured Vegetables</Text>
              <Text style={styles.sectionChevron}>›</Text>
            </View>

            {loading ? (
              <Text style={styles.loadingText}>Loading featured items...</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.featuredScrollView}>
                {renderFeaturedItems()}
              </ScrollView>
            )}
          </View>

          {/* All Vegetables Section */}
          <View style={styles.productsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>All Vegetables</Text>
              <TouchableOpacity>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>

            {loading ? (
              <Text style={styles.loadingText}>Loading vegetables...</Text>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false} style={styles.productsScrollView}>
                {renderProductItems()}
              </ScrollView>
            )}
          </View>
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
    paddingBottom: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ddd',
  },
  profileInfo: {
    marginLeft: 10,
  },
  profileName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  profileId: {
    fontSize: 12,
    color: '#888',
  },
  iconContainer: {
    flexDirection: 'row',
  },
  squareIcon: {
    width: 24,
    height: 24,
    backgroundColor: '#ddd',
    marginRight: 10,
  },
  notificationIcon: {
    width: 24,
    height: 24,
    backgroundColor: '#ddd',
    borderRadius: 12,
  },
  featuredSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 20,
    elevation: 2,
  },
  featuredScrollView: {
    marginTop: 10,
  },
  featuredItem: {
    width: 120,
    marginRight: 15,
    alignItems: 'center',
  },
  featuredImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E8F5E9',
    marginBottom: 8,
  },
  featuredName: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  featuredPrice: {
    fontSize: 12,
    color: '#4CD964',
    fontWeight: 'bold',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  sectionChevron: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#888',
  },
  viewAllText: {
    color: '#4CD964',
    fontSize: 14,
  },
  productsSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 20,
    elevation: 2,
    flex: 1,
  },
  productsScrollView: {
    flex: 1,
  },
  productItem: {
    flexDirection: 'row',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 15,
  },
  productImageContainer: {
    marginRight: 15,
  },
  productImage: {
    width: 70,
    height: 70,
    borderRadius: 10,
    backgroundColor: '#E8F5E9',
  },
  productDetails: {
    flex: 1,
    justifyContent: 'space-between',
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  productDescription: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  productPriceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  addToCartButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#4CD964',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addToCartText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  loadingText: {
    padding: 20,
    textAlign: 'center',
    color: '#888',
  },
});

export default App;