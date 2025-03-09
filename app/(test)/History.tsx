import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const History = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('completed');
  const [completedOrders, setCompletedOrders] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Fetch orders from API
  useEffect(() => {
    fetchOrders();
  }, []);
  
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://192.168.137.215:3000/api/orders-by-vendor/67cbd2b2949771f22e87e08d');
      const data = await response.json();
      
      if (data.success) {
        processOrders(data.data);
      } else {
        setError('Failed to fetch orders');
      }
    } catch (err) {
      setError('Network error occurred');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  const processOrders = (orders) => {
    const processed = orders.map(order => ({
      id: order._id,
      date: formatDate(order.createdAt),
      quantity: order.quantity,
      price: order.finalPrice,
      total: `Rs${(order.totalCost )}`,
      status: capitalizeFirstLetter(order.status),
      vendorName: 'Raichand Thakur', // You would need to fetch vendor name
      estimatedDelivery: formatDate(order.deliveryDate)
    }));
    
    setPendingOrders(processed.filter(order => 
      order.status.toLowerCase() === 'pending'
    ));
    
    setCompletedOrders(processed.filter(order => 
      order.status.toLowerCase() === 'delivered' || 
      order.status.toLowerCase() === 'cancelled'
    ));
  };
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit', 
      month: 'short', 
      year: 'numeric'
    });
  };
  
  const capitalizeFirstLetter = (string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  };
  
  const renderOrderItem = (order, isPending) => (
    <TouchableOpacity 
      key={order.id} 
      style={styles.orderItem}
      onPress={() => router.push(`/orderdetails/${order.id}`)}
    >
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderId}>{order.id.substring(0, 10)}...</Text>
          <Text style={styles.orderDate}>{order.date}</Text>
        </View>
        <View>
          <Text 
            style={[
              styles.orderStatus, 
              order.status === 'Delivered' ? styles.statusDelivered : 
              order.status === 'Cancelled' ? styles.statusCancelled :
              order.status === 'Shipped' ? styles.statusShipped :
              styles.statusProcessing
            ]}
          >
            {order.status}
          </Text>
        </View>
      </View>
      
      <View style={styles.orderContent}>
        <View style={styles.orderImagePlaceholder} />
        <View style={styles.orderDetails}>
          <Text style={styles.vendorName}>{order.vendorName}</Text>
          <Text style={styles.Quantity}>Quantity: {order.quantity}kg</Text>
          <Text style={styles.Quantity}>Price: {order.price}kg</Text>
          {isPending && (
            <Text style={styles.estimatedDelivery}>
              Est. delivery: {order.estimatedDelivery}
            </Text>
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
            <Text style={styles.trackButtonText}>Track Order</Text>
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
                Pending
              </Text>
            </TouchableOpacity>
          </View>
          
          {loading ? (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color="#4CD964" />
              <Text style={styles.loaderText}>Loading orders...</Text>
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={fetchOrders}>
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
              {activeTab === 'completed' ? (
                completedOrders.length > 0 ? (
                  completedOrders.map(order => renderOrderItem(order, false))
                ) : (
                  <View style={styles.emptyState}>
                    <View style={styles.emptyStateIcon} />
                    <Text style={styles.emptyStateText}>No completed orders yet</Text>
                  </View>
                )
              ) : (
                pendingOrders.length > 0 ? (
                  pendingOrders.map(order => renderOrderItem(order, true))
                ) : (
                  <View style={styles.emptyState}>
                    <View style={styles.emptyStateIcon} />
                    <Text style={styles.emptyStateText}>No pending orders</Text>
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
  orderContent: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    marginBottom: 15,
  },
  orderImagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#E8F5E9',
    marginRight: 15,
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
  Quantity: {
    // fontWeight: 'bold',
    fontSize: 12,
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
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 10,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#FF5252',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#4CD964',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 16,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: 'bold',
  }
});

export default History;