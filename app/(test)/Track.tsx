import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, TextInput, Modal, Linking, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';

const TrackingPage = () => {
  const router = useRouter();
  
  // Tracking states
  const [trackingStatus, setTrackingStatus] = useState('In Transit');
  const [estimatedDelivery, setEstimatedDelivery] = useState('Today, 6:30 PM');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  
  // Contact modal state
  const [contactModalVisible, setContactModalVisible] = useState(false);
  
  // Delivery person info (would come from API in real app)
  const [deliveryPerson, setDeliveryPerson] = useState({
    name: 'Ramesh Thapa',
    phone: '+977 9812345678',
    method: 'Truck',
    company: 'FarmFresh Logistics',
    vehicleDetails: 'BA 21 PA 1234'
  });
  
  const [truckLocation, setTruckLocation] = useState({
    latitude: 27.9682, 
    longitude: 83.5371, 
  });
  
  
  const allOrders = [
    {
      orderId: 'ORD-789123',
      status: 'In Transit',
      estimatedDelivery: 'Today, 6:30 PM',
      route: 'Bardiya to Kathmandu',
      items: [
        { name: 'Fresh Tomatoes', quantity: '2 kg', price: 'Rs160' },
        { name: 'Green Spinach', quantity: '1 bunch', price: 'Rs45' },
        { name: 'Red Onions', quantity: '1.5 kg', price: 'Rs60' }
      ],
      subtotal: 'Rs265',
      deliveryFee: 'Rs40',
      total: 'Rs305'
    },
    {
      orderId: 'ORD-456789',
      status: 'Delivered',
      estimatedDelivery: 'Yesterday, 5:15 PM',
      route: 'Pokhara to Kathmandu',
      items: [
        { name: 'Organic Potatoes', quantity: '3 kg', price: 'Rs210' },
        { name: 'Fresh Cucumbers', quantity: '1 kg', price: 'Rs85' }
      ],
      subtotal: 'Rs295',
      deliveryFee: 'Rs40',
      total: 'Rs335'
    },
    {
      orderId: 'ORD-123456',
      status: 'Processing',
      estimatedDelivery: 'Tomorrow, 11:00 AM',
      route: 'Chitwan to Kathmandu',
      items: [
        { name: 'Fresh Bananas', quantity: '2 dozen', price: 'Rs180' },
        { name: 'Red Apples', quantity: '1.5 kg', price: 'Rs210' },
        { name: 'Green Spinach', quantity: '2 bunch', price: 'Rs90' }
      ],
      subtotal: 'Rs480',
      deliveryFee: 'Rs40',
      total: 'Rs520'
    }
  ];
  

  const [orderDetails, setOrderDetails] = useState(allOrders[0]);
  

  const [deliveryStages, setDeliveryStages] = useState([
    { status: 'Order Placed', completed: true, time: '10:15 AM' },
    { status: 'Order Confirmed', completed: true, time: '10:30 AM' },
    { status: 'Departed Bardiya', completed: true, time: '1:45 PM' },
    { status: 'In Transit', completed: true, time: 'Now' },
    { status: 'Arrived in Kathmandu', completed: false, time: '6:30 PM (Est.)' }
  ]);

 
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredOrders([]);
      setShowSearchResults(false);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = allOrders.filter(order => {
   
      if (order.orderId.toLowerCase().includes(query)) {
        return true;
      }
      
    
      return order.items.some(item => 
        item.name.toLowerCase().includes(query)
      );
    });
    
    setFilteredOrders(filtered);
    setShowSearchResults(true);
  }, [searchQuery]);


  const selectOrder = (order) => {
    setOrderDetails(order);
    setTrackingStatus(order.status);
    setEstimatedDelivery(order.estimatedDelivery);
    

    let updatedStages;
    if (order.status === 'Delivered') {
      updatedStages = [
        { status: 'Order Placed', completed: true, time: '10:15 AM' },
        { status: 'Order Confirmed', completed: true, time: '10:30 AM' },
        { status: 'Departed Origin', completed: true, time: '1:45 PM' },
        { status: 'In Transit', completed: true, time: '5:00 PM' },
        { status: 'Delivered', completed: true, time: '6:15 PM' }
      ];
    } else if (order.status === 'Processing') {
      updatedStages = [
        { status: 'Order Placed', completed: true, time: '10:15 AM' },
        { status: 'Order Confirmed', completed: true, time: '10:30 AM' },
        { status: 'Processing', completed: true, time: 'Now' },
        { status: 'Departed Origin', completed: false, time: 'Tomorrow, 9:00 AM (Est.)' },
        { status: 'Delivery', completed: false, time: 'Tomorrow, 11:00 AM (Est.)' }
      ];
    } else {
      updatedStages = [
        { status: 'Order Placed', completed: true, time: '10:15 AM' },
        { status: 'Order Confirmed', completed: true, time: '10:30 AM' },
        { status: 'Departed Origin', completed: true, time: '1:45 PM' },
        { status: 'In Transit', completed: true, time: 'Now' },
        { status: 'Arrived at Destination', completed: false, time: '6:30 PM (Est.)' }
      ];
    }
    
    setDeliveryStages(updatedStages);
    setSearchQuery('');
    setShowSearchResults(false);
  };

  const handlePhoneCall = () => {
    const phoneNumber = deliveryPerson.phone.replace(/\s+/g, '');
    let phoneUrl;
    
    if (Platform.OS === 'android') {
      phoneUrl = `tel:${phoneNumber}`;
    } else {
      phoneUrl = `telprompt:${phoneNumber}`;
    }
    
    Linking.canOpenURL(phoneUrl)
      .then(supported => {
        if (!supported) {
          console.log('Phone call not supported');
        } else {
          return Linking.openURL(phoneUrl);
        }
      })
      .catch(err => console.log(err));
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{flex:1}}>
        
        <View style={styles.container}>
          <ScrollView showsVerticalScrollIndicator={false}>

            <View style={styles.header}>
              <TouchableOpacity onPress={() => router.back()}>
                <View style={styles.backButton}>
                  <Text style={styles.backButtonText}>←</Text>
                </View>
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Track Order</Text>
              <TouchableOpacity>
                <View style={styles.notificationIcon} />
              </TouchableOpacity>
            </View>
            
          
            <View style={styles.searchContainer}>
              <View style={styles.searchBar}>
                <Ionicons name="search-outline" size={20} color="#999" style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search by order ID or product"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  returnKeyType="search"
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity 
                    onPress={() => {
                      setSearchQuery('');
                      setShowSearchResults(false);
                    }}
                    style={styles.clearButton}
                  >
                    <Ionicons name="close-circle" size={18} color="#999" />
                  </TouchableOpacity>
                )}
              </View>
            </View>
            
         
            {showSearchResults && (
              <View style={styles.searchResults}>
                <Text style={styles.searchResultsTitle}>
                  {filteredOrders.length} {filteredOrders.length === 1 ? 'result' : 'results'} found
                </Text>
                <ScrollView style={styles.resultsScroll}>
                  {filteredOrders.length > 0 ? (
                    filteredOrders.map((order, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.searchResultItem}
                        onPress={() => selectOrder(order)}
                      >
                        <View style={[styles.resultStatusBadge, 
                          order.status === 'Delivered' ? styles.deliveredBadge : 
                          order.status === 'Processing' ? styles.processingBadge : styles.inTransitBadge]}>
                          <Text style={styles.resultStatusText}>{order.status}</Text>
                        </View>
                        <View style={styles.resultContent}>
                          <Text style={styles.resultOrderId}>{order.orderId}</Text>
                          <Text style={styles.resultItems}>
                            {order.items.map(item => item.name).join(', ').substring(0, 30)}
                            {order.items.map(item => item.name).join(', ').length > 30 ? '...' : ''}
                          </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                      </TouchableOpacity>
                    ))
                  ) : (
                    <View style={styles.noResults}>
                      <Text style={styles.noResultsText}>No orders found</Text>
                    </View>
                  )}
                </ScrollView>
              </View>
            )}

            {!showSearchResults && (
              <>
                <View style={styles.statusCard}>
                  <View style={styles.statusHeader}>
                    <Text style={styles.orderIdText}>Order: {orderDetails.orderId}</Text>
                    <View style={[styles.statusBadge, 
                      trackingStatus === 'Delivered' ? styles.deliveredBadge : 
                      trackingStatus === 'Processing' ? styles.processingBadge : styles.inTransitBadge]}>
                      <Text style={styles.statusBadgeText}>{trackingStatus}</Text>
                    </View>
                  </View>
                  <Text style={styles.deliveryEstimate}>
                    Estimated Delivery: {estimatedDelivery}
                  </Text>
                  <Text style={styles.routeInfo}>Route: {orderDetails.route || 'Bardiya to Kathmandu'}</Text>
                </View>
             
                <View style={styles.mapContainer}>
                  <MapView
                    provider={PROVIDER_GOOGLE}
                    style={styles.map}
                    initialRegion={{
                      latitude: truckLocation.latitude,
                      longitude: truckLocation.longitude,
                      latitudeDelta: 0.1,
                      longitudeDelta: 0.1,
                    }}
                  >
          
                    <Marker
                      coordinate={truckLocation}
                      title="Delivery Truck"
                      description="Your order is on the way"
                    >
                      <View style={styles.truckMarker}>
                        <Text style={styles.truckMarkerText}>🚚</Text>
                      </View>
                    </Marker>
                  </MapView>
                </View>
                
          
                <View style={styles.trackingProgressContainer}>
                  <Text style={styles.sectionTitle}>Delivery Progress</Text>
                  <View style={styles.progressTracker}>
                    {deliveryStages.map((stage, index) => (
                      <View key={index} style={styles.progressItem}>
                        <View style={styles.progressTimelineContainer}>
                          <View style={[styles.progressCircle, 
                            stage.completed ? styles.completedCircle : styles.pendingCircle]} />
                          {index < deliveryStages.length - 1 && (
                            <View style={[styles.progressLine, 
                              stage.completed && deliveryStages[index + 1].completed 
                                ? styles.completedLine 
                                : styles.pendingLine]} />
                          )}
                        </View>
                        <View style={styles.progressTextContainer}>
                          <Text style={[styles.progressStatus, 
                            stage.completed ? styles.completedText : styles.pendingText]}>
                            {stage.status}
                          </Text>
                          <Text style={styles.progressTime}>{stage.time}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
           
                <View style={styles.orderDetailsContainer}>
                  <Text style={styles.sectionTitle}>Order Details</Text>
                  <ScrollView style={styles.orderItemsScroll}>
                    {orderDetails.items.map((item, index) => (
                      <View key={index} style={styles.orderItem}>
                        <View style={styles.itemImagePlaceholder} />
                        <View style={styles.itemDetails}>
                          <Text style={styles.itemName}>{item.name}</Text>
                          <Text style={styles.itemQuantity}>{item.quantity}</Text>
                        </View>
                        <Text style={styles.itemPrice}>{item.price}</Text>
                      </View>
                    ))}
                    
                    <View style={styles.orderSummary}>
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Subtotal</Text>
                        <Text style={styles.summaryValue}>{orderDetails.subtotal}</Text>
                      </View>
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Delivery Fee</Text>
                        <Text style={styles.summaryValue}>{orderDetails.deliveryFee}</Text>
                      </View>
                      <View style={[styles.summaryRow, styles.totalRow]}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>{orderDetails.total}</Text>
                      </View>
                    </View>
                  </ScrollView>
                </View>
                  
                
              
                <TouchableOpacity 
                  style={styles.contactButton}
                  onPress={() => setContactModalVisible(true)}
                >
                  <Text style={styles.contactButtonText}>Contact Delivery Person</Text>
                </TouchableOpacity>
              </>
            )}
          </ScrollView>
        </View>
  
        <Modal
          animationType="slide"
          transparent={true}
          visible={contactModalVisible}
          onRequestClose={() => setContactModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <View style={styles.modalHandle} />
              
              <Text style={styles.modalTitle}>Delivery Details</Text>
              
              <View style={styles.driverInfoSection}>
                <View style={styles.driverAvatar}>
                  <Text style={styles.driverAvatarText}>
                    {deliveryPerson.name.split(' ').map(n => n[0]).join('')}
                  </Text>
                </View>
                <View style={styles.driverInfo}>
                  <Text style={styles.driverName}>{deliveryPerson.name}</Text>
                  <Text style={styles.driverCompany}>{deliveryPerson.company}</Text>
                </View>
              </View>
              
              <View style={styles.contactInfoSection}>
                <View style={styles.infoRow}>
                  <View style={styles.infoIcon}>
                    <Ionicons name="call-outline" size={22} color="#4CD964" />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Phone Number</Text>
                    <Text style={styles.infoValue}>{deliveryPerson.phone}</Text>
                  </View>
                  {/* <TouchableOpacity 
                    style={styles.callButton}
                    onPress={handlePhoneCall}
                  >
                    <Text style={styles.callButtonText}>Call</Text>
                  </TouchableOpacity> */}
                </View>
                
                <View style={styles.infoRow}>
                  <View style={styles.infoIcon}>
                    <Ionicons name="car-outline" size={22} color="#4CD964" />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Delivery Method</Text>
                    <Text style={styles.infoValue}>{deliveryPerson.method}</Text>
                  </View>
                </View>
                
                <View style={styles.infoRow}>
                  <View style={styles.infoIcon}>
                    <Ionicons name="clipboard-outline" size={22} color="#4CD964" />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Vehicle Number</Text>
                    <Text style={styles.infoValue}>{deliveryPerson.vehicleDetails}</Text>
                  </View>
                </View>
              </View>
{/*               
              // <TouchableOpacity 
              //   style={styles.closeButton}
              //   onPress={() => setContactModalVisible(false)}
              // >
              //   <Text style={styles.closeButtonText}>Close</Text> */}
              {/* // </TouchableOpacity> */}
            </View>
          </View>
        </Modal>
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
    marginBottom: 15,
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
  notificationIcon: {
    width: 24,
    height: 24,
    backgroundColor: '#ddd',
    borderRadius: 12,
  },
  // Search styles
  searchContainer: {
    marginBottom: 15,
  },
  searchBar: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 14,
  },
  clearButton: {
    padding: 5,
  },
  searchResults: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    maxHeight: '70%',
  },
  searchResultsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#888',
    marginBottom: 10,
  },
  resultsScroll: {
    maxHeight: '100%',
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  resultStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginRight: 10,
  },
  resultStatusText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  resultContent: {
    flex: 1,
  },
  resultOrderId: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  resultItems: {
    fontSize: 12,
    color: '#888',
  },
  noResults: {
    padding: 20,
    alignItems: 'center',
  },
  noResultsText: {
    color: '#888',
    fontSize: 14,
  },
  statusCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderIdText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  inTransitBadge: {
    backgroundColor: '#FFF9C4',
  },
  deliveredBadge: {
    backgroundColor: '#E8F5E9',
  },
  processingBadge: {
    backgroundColor: '#E3F2FD',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  deliveryEstimate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  routeInfo: {
    fontSize: 14,
    color: '#666',
    fontWeight: 'bold',
  },
  mapContainer: {
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 15,
  },
  map: {
    width: Dimensions.get('window').width - 32,
    height: 200,
  },
  truckMarker: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  truckMarkerText: {
    fontSize: 24,
  },
  trackingProgressContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  progressTracker: {
    marginLeft: 10,
  },
  progressItem: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  progressTimelineContainer: {
    width: 20,
    alignItems: 'center',
  },
  progressCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  completedCircle: {
    backgroundColor: '#4CD964',
  },
  pendingCircle: {
    backgroundColor: '#E0E0E0',
    borderWidth: 2,
    borderColor: '#BDBDBD',
  },
  progressLine: {
    width: 2,
    height: 30,
    marginTop: 2,
  },
  completedLine: {
    backgroundColor: '#4CD964',
  },
  pendingLine: {
    backgroundColor: '#E0E0E0',
  },
  progressTextContainer: {
    marginLeft: 15,
    flex: 1,
  },
  progressStatus: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  completedText: {
    color: '#4CD964',
  },
  pendingText: {
    color: '#9E9E9E',
  },
  progressTime: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  orderDetailsContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    flex: 1,
    elevation: 2,
  },
  orderItemsScroll: {
    flex: 1,
  },
  orderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemImagePlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#E8F5E9',
    marginRight: 10,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  itemQuantity: {
    fontSize: 12,
    color: '#888',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  orderSummary: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#888',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  totalRow: {
    marginTop: 5,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  contactButton: {
    backgroundColor: '#4CD964',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 10
  },
  contactButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  
  // Modal styles
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingTop: 10,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  driverInfoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  driverAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  driverAvatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  driverCompany: {
    fontSize: 14,
    color: '#666',
  },
  contactInfoSection: {
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  callButton: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal:10
  },
})

export default TrackingPage;