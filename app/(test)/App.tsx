import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const App = () => {
  const router = useRouter();
  return (
    <SafeAreaProvider>
        <SafeAreaView style={{flex:1}}>


    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/profile')}>
          <View style={styles.profileContainer}>
            <View style={styles.profileImage} />
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>Raj Kiran</Text>
              <Text style={styles.profileId}>ID: 123456</Text>
            </View>
          </View>
        </TouchableOpacity>
        <View style={styles.iconContainer}>
          <View style={styles.squareIcon} />
          <View style={styles.notificationIcon} />
        </View>
      </View>

      {/* Featured Products Section */}
      <View style={styles.featuredSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Featured Vegetables</Text>
          <Text style={styles.sectionChevron}>›</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.featuredScrollView}>
          <View style={styles.featuredItem}>
            <View style={styles.featuredImage} />
            <Text style={styles.featuredName}>Premium Tomatoes</Text>
            <Text style={styles.featuredPrice}>₹120/kg</Text>
          </View>
          <View style={styles.featuredItem}>
            <View style={styles.featuredImage} />
            <Text style={styles.featuredName}>Organic Spinach</Text>
            <Text style={styles.featuredPrice}>₹80/bunch</Text>
          </View>
          <View style={styles.featuredItem}>
            <View style={styles.featuredImage} />
            <Text style={styles.featuredName}>Fresh Carrots</Text>
            <Text style={styles.featuredPrice}>₹60/kg</Text>
          </View>
        </ScrollView>
      </View>

      {/* All Vegetables Section */}
      <View style={styles.productsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>All Vegetables</Text>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.productsScrollView}>
          {/* Product Item 1 */}
          <TouchableOpacity style={styles.productItem}  onPress={() => router.push('/(test)/Vegetabledetail')} >
            <View style={styles.productImageContainer}>
              <View style={styles.productImage} />
            </View>
            <View style={styles.productDetails}>
              <Text style={styles.productName}>Fresh Tomatoes</Text>
              <Text style={styles.productDescription}>Locally grown, pesticide-free</Text>
              <View style={styles.productPriceContainer}>
                <Text style={styles.productPrice}>₹80/kg</Text>
                <View style={styles.addToCartButton}>
                  <Text style={styles.addToCartText}>+</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>

          {/* Product Item 2 */}
          <TouchableOpacity style={styles.productItem}>
            <View style={styles.productImageContainer}>
              <View style={styles.productImage} />
            </View>
            <View style={styles.productDetails}>
              <Text style={styles.productName}>Green Spinach</Text>
              <Text style={styles.productDescription}>Organic, fresh harvested</Text>
              <View style={styles.productPriceContainer}>
                <Text style={styles.productPrice}>₹45/bunch</Text>
                <View style={styles.addToCartButton}>
                  <Text style={styles.addToCartText}>+</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>

          {/* Product Item 3 */}
          <TouchableOpacity style={styles.productItem} >
            <View style={styles.productImageContainer}>
              <View style={styles.productImage} />
            </View>
            <View style={styles.productDetails}>
              <Text style={styles.productName}>Fresh Potatoes</Text>
              <Text style={styles.productDescription}>Farm-fresh, premium quality</Text>
              <View style={styles.productPriceContainer}>
                <Text style={styles.productPrice}>₹30/kg</Text>
                <View style={styles.addToCartButton}>
                  <Text style={styles.addToCartText}>+</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>

          {/* Product Item 4 */}
          <TouchableOpacity style={styles.productItem} >
            <View style={styles.productImageContainer}>
              <View style={styles.productImage} />
            </View>
            <View style={styles.productDetails}>
              <Text style={styles.productName}>Red Onions</Text>
              <Text style={styles.productDescription}>Sweet and crispy</Text>
              <View style={styles.productPriceContainer}>
                <Text style={styles.productPrice}>₹40/kg</Text>
                <View style={styles.addToCartButton}>
                  <Text style={styles.addToCartText}>+</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>

          {/* Product Item 5 */}
          <TouchableOpacity style={styles.productItem} >
            <View style={styles.productImageContainer}>
              <View style={styles.productImage} />
            </View>
            <View style={styles.productDetails}>
              <Text style={styles.productName}>Fresh Cucumber</Text>
              <Text style={styles.productDescription}>Crisp and juicy</Text>
              <View style={styles.productPriceContainer}>
                <Text style={styles.productPrice}>₹25/piece</Text>
                <View style={styles.addToCartButton}>
                  <Text style={styles.addToCartText}>+</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        </ScrollView>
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
});

export default App;