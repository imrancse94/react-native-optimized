import React, { useRef, useCallback, useEffect } from 'react';
import { View, FlatList, ActivityIndicator, Text, StyleSheet } from 'react-native';

// Enhanced fake API service with pagination support
const fakeApi = {
  getItems: async (page, pageSize = 20) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const items = [];
    const totalItems = 2000; // Simulating 200 items total in backend
    const startIndex = (page - 1) * pageSize;
    
    // If requested page is beyond available data
    if (startIndex >= totalItems) {
      return { items: [], total: totalItems };
    }
    
    for (let i = 0; i < pageSize && startIndex + i < totalItems; i++) {
      items.push({
        id: `${startIndex + i}`,
        text: `Item ${startIndex + i + 1}`,
        details: `Details for item ${startIndex + i + 1}`,
        value: Math.floor(Math.random() * 1000)
      });
    }
    
    return { items, total: totalItems };
  }
};

const PaginatedInfiniteScroll = () => {
  // All state in a single ref object
  const stateRef = useRef({
    data: [],
    loading: false,
    refreshing: false,
    page: 1,
    hasMore: true,
    totalItems: 0,
    pageSize: 15 // Smaller page size for better pagination testing
  });

  const isFetchingRef = useRef(false);
  const flatListRef = useRef(null);

  // Force update mechanism
  const [, forceUpdate] = React.useState();
  const triggerRender = useCallback(() => forceUpdate({}), []);

  const fetchData = useCallback(async (isRefresh = false) => {
    if (isFetchingRef.current) return;
    
    try {
      isFetchingRef.current = true;
      stateRef.current.loading = true;
      // triggerRender();

      const currentPage = isRefresh ? 1 : stateRef.current.page;
      const { items, total } = await fakeApi.getItems(currentPage, stateRef.current.pageSize);
      
      stateRef.current.totalItems = total;
      
      if (items.length === 0) {
        stateRef.current.hasMore = false;
      } else {
        stateRef.current.data = isRefresh 
          ? items 
          : [...stateRef.current.data, ...items];
        stateRef.current.page = isRefresh ? 2 : stateRef.current.page + 1;
        stateRef.current.hasMore = 
          stateRef.current.data.length < stateRef.current.totalItems;
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      isFetchingRef.current = false;
      stateRef.current.loading = false;
      stateRef.current.refreshing = false;
      triggerRender();
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = useCallback(() => {
    stateRef.current.refreshing = true;
    stateRef.current.hasMore = true;
    triggerRender();
    fetchData(true);
  }, [fetchData]);

  const handleEndReached = useCallback(() => {
    if (!stateRef.current.loading && stateRef.current.hasMore) {
      fetchData();
    }
  }, [fetchData]);

  const renderItem = useCallback(({ item }) => (
    <View style={styles.item}>
      <Text style={styles.title}>{item.text}</Text>
      <Text style={styles.details}>{item.details}</Text>
      <Text style={styles.value}>Value: {item.value}</Text>
      <Text style={styles.pageInfo}>
        Page: {Math.ceil((parseInt(item.id) + 1) / stateRef.current.pageSize)}
      </Text>
    </View>
  ), []);

  const renderFooter = useCallback(() => {
    if (!stateRef.current.loading) return null;
    
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" />
        <Text style={styles.footerText}>
          Loading page {stateRef.current.page}...
        </Text>
      </View>
    );
  }, []);

  const renderHeader = useCallback(() => (
    <View style={styles.header}>
      <Text style={styles.headerText}>
        Showing {stateRef.current.data.length} of {stateRef.current.totalItems} items
      </Text>
    </View>
  ), []);

  console.log('re-rendering....')

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={stateRef.current.data}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.1} // More sensitive threshold for pagination
        onRefresh={handleRefresh}
        refreshing={!!stateRef.current.refreshing}
        initialNumToRender={stateRef.current.pageSize}
        maxToRenderPerBatch={stateRef.current.pageSize}
        windowSize={21}
        removeClippedSubviews={true}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f0f0',
  },
  item: {
    backgroundColor: 'white',
    padding: 20,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 8,
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  details: {
    fontSize: 14,
    color: '#666',
    marginVertical: 4,
  },
  value: {
    fontSize: 16,
    color: '#2a52be',
    fontWeight: 'bold',
  },
  pageInfo: {
    fontSize: 12,
    color: '#888',
    marginTop: 6,
  },
  footer: {
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    marginTop: 8,
    fontSize: 12,
    color: '#666',
  },
  header: {
    padding: 12,
    backgroundColor: '#e0e0e0',
  },
  headerText: {
    fontSize: 14,
    textAlign: 'center',
    color: '#444',
  },
});

export default PaginatedInfiniteScroll;