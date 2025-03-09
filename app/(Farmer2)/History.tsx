import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const History = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('completed');
  const [completedOrders, setCompletedOrders] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  useEffect(() => {
    // Fetch orders data from API when component mounts
    fetchOrders();
  }, []);
  
  const fetchOrders = async () => {
    try {
      setLoading(true);
      
      // Make the actual API call
      const response = await fetch('http://192.168.137.215:3000/api/orders-by-farmer/67cbc52aa7625831ac0d3f3f');
      const apiResponse = await response.json();
      
      if (!apiResponse.success) {
        throw new Error(apiResponse.message || 'Failed to fetch orders');
      }
      
      // Process API data and separate completed from pending
      const processedOrders = apiResponse.data.map(order => {
        // Format dates
        const deliveryDate = new Date(order.deliveryDate);
        const formattedDeliveryDate = deliveryDate.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        });
        
        const createdDate = new Date(order.createdAt);
        const formattedCreatedDate = createdDate.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        });
        
        // Create a truncated vendor ID for display
        const truncatedVendorId = `xxxxx...${order.vendorId.slice(-5)}`;
        
        // Map status to display status
        let displayStatus;
        switch(order.status) {
          case 'pending':
            displayStatus = 'Bid Accepted';
            break;
          case 'completed':
            displayStatus = 'Delivered';
            break;
          case 'cancelled':
            displayStatus = 'Cancelled';
            break;
          case 'shipped':
            displayStatus = 'Shipped';
            break;
          default:
            displayStatus = 'Processing';
        }
        
        // Calculate total price in rupees format
        const totalRupees = `Rs ${order.totalCost}`;
        
        return {
          id: order._id,
          date: formattedCreatedDate,
          items: [`Crop (${order.quantity}kg)`], // Would be better with actual crop name
          total: totalRupees,
          status: displayStatus,
          vendorName: truncatedVendorId,
          estimatedDelivery: formattedDeliveryDate,
          bidPrice: `${order.finalPrice}/kg`,
          quantity: `${order.quantity}kg`,
          isBid: order.status === 'pending',
          transportationCost: order.transportationCost
        };
      });
      
      // Separate orders by status
      const pending = processedOrders.filter(order => order.status === 'Bid Accepted' || order.status === 'Processing' || order.status === 'Shipped');
      const completed = processedOrders.filter(order => order.status === 'Delivered' || order.status === 'Cancelled');
      
      setPendingOrders(pending);
      setCompletedOrders(completed);
      
      setLoading(false);
      setRefreshing(false);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setLoading(false);
      setRefreshing(false);
    }
  };
  
  // Handle pull-to-refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchOrders();
  }, []);
  
  // Fetch crop details to show proper crop name
  const fetchCropDetails = async (cropId) => {
    try {
      const response = await fetch(`http://192.168.137.215:3000/api/crops-get/${cropId}`);
      const cropData = await response.json();
      return cropData.name || 'Unknown Crop';
    } catch (error) {
      console.error('Error fetching crop details:', error);
      return 'Unknown Crop';
    }
  };
  
  const renderOrderItem = (order, isPending) => (
    <TouchableOpacity 
      key={order.id} 
      style={styles.orderItem}
      onPress={() => router.push(`/orderdetails/${order.id}`)}
    >
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderId}>{order.id}</Text>
          <Text style={styles.orderDate}>{order.date}</Text>
        </View>
        <View>
          <Text 
            style={[
              styles.orderStatus, 
              order.status === 'Delivered' ? styles.statusDelivered : 
              order.status === 'Cancelled' ? styles.statusCancelled :
              order.status === 'Bid Accepted' ? styles.statusAccepted :
              order.status === 'Shipped' ? styles.statusShipped :
              styles.statusProcessing
            ]}
          >
            {order.status}
          </Text>
        </View>
      </View>
      
      <View style={styles.orderContent}>
        <View style={styles.orderDetails}>
          <Text style={styles.vendorName}>{order.vendorName}</Text>
          <Text style={styles.itemsList}>
            {order.items.slice(0, 2).join(', ')}
            {order.items.length > 2 ? ` +${order.items.length - 2} more` : ''}
          </Text>
          {isPending && (
            <Text style={styles.estimatedDelivery}>
              Est. delivery: {order.estimatedDelivery}
            </Text>
          )}
          {order.isBid && (
            <View style={styles.bidDetails}>
              <Text style={styles.bidInfo}>Bid Price: Rs{order.bidPrice}</Text>
              <Text style={styles.bidInfo}>Quantity: {order.quantity}</Text>
              <Text style={styles.bidInfo}>Transport: Rs{order.transportationCost}</Text>
            </View>
          )}
          <Text style={styles.orderTotal}>{order.total}</Text>
        </View>
      </View>
      
      <View style={styles.orderFooter}>
        {!isPending && order.status === 'Delivered' && (
          <TouchableOpacity style={styles.reorderButton}>
            <Text style={styles.reorderButtonText}>Reorder</Text>
          </TouchableOpacity>
        )}
        {!isPending && (
          <TouchableOpacity style={styles.reviewButton}>
            <Text style={styles.reviewButtonText}>
              {order.status === 'Delivered' ? 'Leave Review' : 'View Details'}
            </Text>
          </TouchableOpacity>
        )}
        {isPending && (
          <TouchableOpacity style={styles.trackButton}>
            <Text style={styles.trackButtonText}>
              {order.isBid ? 'View Details' : 'Track Order'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
  
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{flex:1}}>
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <View style={styles.backButton}>
                <Text style={styles.backButtonText}>←</Text>
              </View>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>My Orders</Text>
            <View style={{width: 36}} />
          </View>
          
          <View style={styles.tabContainer}>
            <TouchableOpacity 
              style={[styles.tabButton, activeTab === 'completed' && styles.activeTabButton]}
              onPress={() => setActiveTab('completed')}
            >
              <Text style={[styles.tabText, activeTab === 'completed' && styles.activeTabText]}>
                Completed
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tabButton, activeTab === 'pending' && styles.activeTabButton]}
              onPress={() => setActiveTab('pending')}
            >
              <Text style={[styles.tabText, activeTab === 'pending' && styles.activeTabText]}>
                Accepted
              </Text>
            </TouchableOpacity>
          </View>
          
          {loading ? (
            <View style={styles.loadingContainer}>
              <Text>Loading orders...</Text>
            </View>
          ) : (
            <ScrollView 
              showsVerticalScrollIndicator={false} 
              style={styles.scrollView}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={['#4CD964']}
                  tintColor={'#4CD964'}
                />
              }
            >
              {activeTab === 'completed' ? (
                completedOrders.length > 0 ? (
                  completedOrders.map(order => renderOrderItem(order, false))
                ) : (
                  <View style={styles.emptyState}>
                    <View style={styles.emptyStateIcon} />
                    <Text style={styles.emptyStateText}>No completed orders yet</Text>
                    <Text style={styles.emptyStateSubtext}>Pull down to refresh</Text>
                  </View>
                )
              ) : (
                pendingOrders.length > 0 ? (
                  pendingOrders.map(order => renderOrderItem(order, true))
                ) : (
                  <View style={styles.emptyState}>
                    <View style={styles.emptyStateIcon} />
                    <Text style={styles.emptyStateText}>No pending orders</Text>
                    <Text style={styles.emptyStateSubtext}>Pull down to refresh</Text>
                  </View>
                )
              )}
            </ScrollView>
          )}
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 4,
    marginBottom: 20,
    elevation: 2,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 14,
  },
  activeTabButton: {
    backgroundColor: '#4CD964',
  },
  tabText: {
    fontWeight: 'bold',
    color: '#888',
  },
  activeTabText: {
    color: 'white',
  },
  scrollView: {
    flex: 1,
  },
  orderItem: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 10,
    marginBottom: 10,
  },
  orderId: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  orderDate: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  orderStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDelivered: {
    backgroundColor: '#E8F5E9',
    color: '#4CD964',
  },
  statusCancelled: {
    backgroundColor: '#FFEBEE',
    color: '#FF5252',
  },
  statusProcessing: {
    backgroundColor: '#FFF8E1',
    color: '#FFC107',
  },
  statusShipped: {
    backgroundColor: '#E3F2FD',
    color: '#2196F3',
  },
  statusAccepted: {
    backgroundColor: '#E0F7FA',
    color: '#00BCD4',
  },
  orderContent: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    marginBottom: 15,
  },
  orderDetails: {
    flex: 1,
    justifyContent: 'space-between',
  },
  vendorName: {
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 4,
  },
  itemsList: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  estimatedDelivery: {
    fontSize: 12,
    color: '#4CD964',
    marginBottom: 4,
  },
  bidDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  bidInfo: {
    fontSize: 12,
    color: '#00BCD4',
    marginRight: 10,
    marginBottom: 2,
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CD964',
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  reorderButton: {
    backgroundColor: '#E8F5E9',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginRight: 10,
  },
  reorderButtonText: {
    color: '#4CD964',
    fontWeight: 'bold',
    fontSize: 12,
  },
  reviewButton: {
    backgroundColor: '#4CD964',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  reviewButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  trackButton: {
    backgroundColor: '#4CD964',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  trackButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E8F5E9',
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#aaa',
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});

export default History;