import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const App = () => {
  const router = useRouter();
  const [vegetables, setVegetables] = useState([]);
  const [farmerInfo, setFarmerInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Using the farmer ID from the API response in the screenshot
  const farmerId = "67cbc52aa7625831ac0d3f3f";

  useEffect(() => {
    fetchFarmerDetails();
    fetchVegetables();
  }, []);

  const fetchFarmerDetails = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const response = await fetch(
        `http://192.168.137.215:3000/api/farmer-get/${farmerId}`,
        { signal: controller.signal }
      );
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        setFarmerInfo(result.data);
      } else {
        setError(result.message || 'Failed to fetch farmer details');
      }
    } catch (err) {
      setError(`Error: ${err.message}`);
      console.error('Fetch error:', err);
    }
  };

  const fetchVegetables = async () => {
    try {
      const response = await fetch(`http://192.168.137.215:3000/api/crops-get/${farmerId}`);
      const data = await response.json();
      if (data.success) {
        // Filter vegetables to only include those with matching farmerId
        const filteredVegetables = data.data.filter(veg => veg.farmerId === farmerId);
        setVegetables(filteredVegetables);
      } else {
        console.error('Failed to fetch vegetables:', data.message);
        setError(data.message || 'Failed to fetch vegetables');
      }
    } catch (error) {
      console.error('Error fetching vegetables:', error);
      setError(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleVegetablePress = (vegId) => {
    console.log("Navigating to vegetable detail with ID:", vegId);
    // Navigate to the vegetable detail screen with the vegetable ID as a parameter
    router.push({
      pathname: '/(FarmerCrop)/FarmerVegetableDetail',
      params: { id: vegId }
    });
  };

  const renderFeaturedItems = () => {
    // Select top 3 vegetables for featured section (could be based on price or other criteria)
    const featuredVegetables = vegetables.slice(0, 3);
    
    return featuredVegetables.map((item, index) => (
      <TouchableOpacity 
        key={item._id || index} 
        style={styles.featuredItem}
        onPress={() => handleVegetablePress(item._id)}
      >
        {item.images && item.images.length > 0 ? (
          <Image 
            source={{ uri: item.images[0] }} 
            style={styles.featuredImage} 
            resizeMode="cover"
          />
        ) : (
          <View style={styles.featuredImage}>
            <Text style={styles.placeholderText}>{item.name ? item.name.charAt(0) : 'V'}</Text>
          </View>
        )}
        <Text style={styles.featuredName}>{item.name}</Text>
        <Text style={styles.featuredPrice}>Rs {item.basePrice}/kg</Text>
      </TouchableOpacity>
    ));
  };

  const renderProductItems = () => {
    return vegetables.map((item, index) => (
      <TouchableOpacity 
        key={item._id || index} 
        style={styles.productItem} 
        onPress={() => handleVegetablePress(item._id)}
      >
        <View style={styles.productImageContainer}>
          {item.images && item.images.length > 0 ? (
            <Image 
              source={{ uri: item.images[0] }} 
              style={styles.productImage} 
              resizeMode="cover"
            />
          ) : (
            <View style={styles.productImage}>
              <Text style={styles.placeholderText}>{item.name ? item.name.charAt(0) : 'V'}</Text>
            </View>
          )}
        </View>
        <View style={styles.productDetails}>
          <Text style={styles.productName}>{item.name}</Text>
          <Text style={styles.productDescription}>
            {`Quantity: ${item.quantity || 0} kg • Harvested: ${item.harvestDate ? new Date(item.harvestDate).toLocaleDateString() : 'N/A'}`}
          </Text>
          <View style={styles.productPriceContainer}>
            <Text style={styles.productPrice}>Rs {item.basePrice || 0}/kg</Text>
            <TouchableOpacity 
              style={styles.editButton}
              onPress={() => router.push(`/edit-vegetable?id=${item._id}`)}
            >
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    ));
  };

  if (loading) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={{flex: 1}}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4CD964" />
            <Text style={{marginTop: 16}}>Loading your vegetables...</Text>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  if (error || (!farmerInfo && !loading)) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={{flex: 1}}>
          <View style={styles.loadingContainer}>
            <Text style={{color: 'red'}}>{error || 'Failed to load data'}</Text>
            <TouchableOpacity 
              style={{marginTop: 16, padding: 10, backgroundColor: '#4CD964', borderRadius: 8}}
              onPress={() => {
                setLoading(true);
                setError(null);
                fetchFarmerDetails();
                fetchVegetables();
              }}>
              <Text style={{color: 'white'}}>Retry</Text>
            </TouchableOpacity>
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
            <TouchableOpacity onPress={() => router.push('/profile')}>
              <View style={styles.profileContainer}>
                {farmerInfo && farmerInfo.picture ? (
                  <Image source={{ uri: farmerInfo.picture }} style={styles.profileImage} resizeMode="cover" />
                ) : (
                  <View style={styles.profileImage}>
                    <Text style={styles.profileInitial}>
                      {farmerInfo && farmerInfo.name ? farmerInfo.name.charAt(0) : 'F'}
                    </Text>
                  </View>
                )}
                <View style={styles.profileInfo}>
                  <Text style={styles.profileName}>{farmerInfo ? farmerInfo.name : 'Loading...'}</Text>
                  {/* <Text style={styles.profileId}>ID: {farmerInfo ? farmerInfo.id : '...'}</Text> */}
                </View>
              </View>
            </TouchableOpacity>
            {/* <View style={styles.iconContainer}>
              <TouchableOpacity style={styles.addButton} onPress={() => router.push('/add-vegetable')}>
                <Text style={styles.addButtonText}>+</Text>
              </TouchableOpacity>
            </View> */}
          </View>

          <View style={styles.walletSection}>
            <Text style={styles.walletLabel}>Wallet Balance</Text>
            <Text style={styles.walletBalance}>Rs {farmerInfo ? farmerInfo.walletBalance : '0'}</Text>
          </View>

          <View style={styles.featuredSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Featured Vegetables</Text>
              <TouchableOpacity>
                <Text style={styles.sectionChevron}>›</Text>
              </TouchableOpacity>
            </View>

            {vegetables.length === 0 ? (
              <Text style={styles.noDataText}>No vegetables listed yet. Add your first vegetable!</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.featuredScrollView}>
                {renderFeaturedItems()}
              </ScrollView>
            )}
          </View>

          {/* All Vegetables Section */}
          <View style={styles.productsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>All My Vegetables</Text>
              <TouchableOpacity onPress={() => router.push('../(FarmerCrop)/FarmerVegetableDetail')}>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>

            {vegetables.length === 0 ? (
              <View style={styles.noDataContainer}>
                <Text style={styles.noDataText}>You haven't added any vegetables yet.</Text>
                <TouchableOpacity 
                  style={styles.addVegetableButton}
                  onPress={() => router.push('/add-vegetable')}
                >
                  <Text style={styles.addVegetableButtonText}>Add Vegetable</Text>
                </TouchableOpacity>
              </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f8f2',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4CD964',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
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
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4CD964',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  walletSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 16,
    elevation: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  walletLabel: {
    fontSize: 14,
    color: '#555',
  },
  walletBalance: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  featuredSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 16,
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#4CD964',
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
    justifyContent: 'center',
    alignItems: 'center',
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
  editButton: {
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
    backgroundColor: '#4CD964',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  noDataContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noDataText: {
    textAlign: 'center',
    color: '#888',
    marginBottom: 15,
  },
  addVegetableButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#4CD964',
    borderRadius: 8,
  },
  addVegetableButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default App;