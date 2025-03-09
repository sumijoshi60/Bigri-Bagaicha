import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Linking, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';

const VendorDetailsPage = () => {
  
  const router = useRouter();
  const params = useLocalSearchParams();
  const vendorId = params.id;
  
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchVendorDetails = async () => {
      try {
        setLoading(true);
        
        // Add timeout to the fetch request
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
        
        const response = await fetch(
          `http://192.168.137.215:3000/api/vendor-get/${vendorId || '67cbd2b2949771f22e87e08d'}`,
          { signal: controller.signal }
        );
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          throw new Error(`Server responded with status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
          setVendor(result.data);
        } else {
          setError(result.message || 'Failed to fetch vendor details');
        }
      } catch (err) {
        if (err.name === 'AbortError') {
          setError('Request timed out. Please check your connection.');
        } else {
          setError(`Error: ${err.message}`);
        }
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchVendorDetails();
  }, [vendorId]);
  
  const handleCall = () => {
    if (vendor && vendor.phone) {
      Linking.openURL(`tel:${vendor.phone}`);
    }
  };
  
  const handleDirections = () => {
    if (vendor && vendor.location) {
      const { latitude, longitude } = vendor.location;
      Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`);
    }
  };
  
  if (loading) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
          <ActivityIndicator size="large" color="#4CD964" />
          <Text style={{marginTop: 16}}>Loading vendor details...</Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }
  
  if (error || !vendor) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
          <Text style={{color: 'red'}}>{error || 'Vendor not found'}</Text>
          <TouchableOpacity 
            style={{marginTop: 16, padding: 10, backgroundColor: '#4CD964', borderRadius: 8}}
            onPress={() => router.back()}>
            <Text style={{color: 'white'}}>Go Back</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }
  
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{flex: 1}}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <View style={styles.backButton}>
                <Text style={styles.backButtonText}>←</Text>
              </View>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Vendor Details</Text>
            <View style={{width: 36}} />
          </View>
          
          <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
            <View style={styles.profileSection}>
              {vendor.profilePictureUrl ? (
                <Image 
                  source={{uri: vendor.profilePictureUrl}} 
                  style={styles.profileImage}
                  defaultSource={require('../../assets/images/icon.png')} // Add a default image to your assets
                />
              ) : (
                <View style={styles.profileImagePlaceholder}>
                  <Text style={styles.profileImagePlaceholderText}>
                    {vendor.vendorName ? vendor.vendorName.charAt(0) : 'V'}
                  </Text>
                </View>
              )}
              
              <Text style={styles.profileName}>{vendor.vendorName || 'Unknown Vendor'}</Text>
              <Text style={styles.ownerName}>Owner: {vendor.ownerName || 'N/A'}</Text>
              
              <View style={styles.verificationBadge}>
                <Text style={styles.verificationText}>
                  {vendor.verified ? 'Verified Vendor' : 'Unverified Vendor'}
                </Text>
              </View>
              
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{vendor.biddingPoints || 0}</Text>
                  <Text style={styles.statLabel}>Bid Points</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{vendor._v || 0}</Text>
                  <Text style={styles.statLabel}>Version</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>
                    {vendor.createdAt ? new Date(vendor.createdAt).getFullYear() : 'N/A'}
                  </Text>
                  <Text style={styles.statLabel}>Since</Text>
                </View>
              </View>
            </View>
            
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Contact Information</Text>
              <View style={styles.contactItem}>
                <View style={styles.menuIconGreen} />
                <Text style={styles.contactLabel}>Phone:</Text>
                <Text style={styles.contactValue}>{vendor.phone || 'N/A'}</Text>
              </View>
              
              <View style={styles.contactItem}>
                <View style={styles.menuIconGreen} />
                <Text style={styles.contactLabel}>ID:</Text>
                <Text style={styles.contactValue}>{vendor.id || 'N/A'}</Text>
              </View>
              
              <View style={styles.actionButtonsContainer}>
                <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
                  <Text style={styles.actionButtonText}>Call Vendor</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionButton, {backgroundColor: '#4a80f5'}]} onPress={handleDirections}>
                  <Text style={styles.actionButtonText}>Get Directions</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            {vendor.location && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Location</Text>
                <View style={styles.contactItem}>
                  <View style={styles.menuIconBlue} />
                  <Text style={styles.contactLabel}>Address:</Text>
                  <Text style={styles.contactValue}>{vendor.location.address || 'N/A'}</Text>
                </View>
                
                {vendor.location.latitude && vendor.location.longitude && (
                  <View style={styles.mapContainer}>
                    <MapView
                      style={styles.map}
                      initialRegion={{
                        latitude: vendor.location.latitude,
                        longitude: vendor.location.longitude,
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                      }}
                    >
                      <Marker
                        coordinate={{
                          latitude: vendor.location.latitude,
                          longitude: vendor.location.longitude,
                        }}
                        title={vendor.vendorName}
                        description={vendor.location.address}
                      />
                    </MapView>
                  </View>
                )}
              </View>
            )}
            
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Additional Information</Text>
              <View style={styles.contactItem}>
                <View style={styles.menuIconOrange} />
                <Text style={styles.contactLabel}>Created:</Text>
                <Text style={styles.contactValue}>
                  {vendor.createdAt ? new Date(vendor.createdAt).toLocaleDateString() : 'N/A'}
                </Text>
              </View>
            </View>
            
            <View style={styles.versionContainer}>
              <Text style={styles.versionText}>Fresh Mart Vendor App v1.0.0</Text>
            </View>
          </ScrollView>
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
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  backButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  profileSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 2,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 15,
  },
  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#4CD964',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  profileImagePlaceholderText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: 'white',
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  ownerName: {
    fontSize: 14,
    color: '#555',
    marginBottom: 10,
  },
  verificationBadge: {
    backgroundColor: '#E8F5E9',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 15,
  },
  verificationText: {
    color: '#4CD964',
    fontWeight: '600',
    fontSize: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: '100%',
    backgroundColor: '#f0f0f0',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 20,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  contactLabel: {
    width: 80,
    fontSize: 14,
    color: '#555',
  },
  contactValue: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  menuIconGreen: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    marginRight: 15,
  },
  menuIconBlue: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E3F2FD',
    marginRight: 15,
  },
  menuIconOrange: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFF3E0',
    marginRight: 15,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#4CD964',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  mapContainer: {
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 10,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  versionContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  versionText: {
    color: '#888',
    fontSize: 12,
  },
});

export default VendorDetailsPage;