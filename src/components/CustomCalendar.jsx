import React, { useState, useRef, useCallback, useEffect } from 'react';
import { FlatList, View, Text, StyleSheet } from 'react-native';
import { Calendar } from 'react-native-calendars'; // Example calendar component
import moment from 'moment'; // Recommended for date manipulation

// Helper function to get a unique key for events (since some IDs are duplicates in the original data)
const keyExtractor = (item, index) => item.date + item.title + index;

// Fixed height for each event item for scroll calculations
const ITEM_HEIGHT = 50; 

const CustomCalendar = () => {
  const initialDate = new Date().toISOString().split('T')[0];
  const [currentDate, setCurrentDate] = useState(initialDate); // Date for calendar highlighting/view
  const flatListRef = useRef(null);
  const isScrollingRef = useRef(false); // Flag to prevent circular updates

  const events = [
    // Your event data with date properties
    { id: '1', date: '2025-10-01', title: 'Event A' },
    { id: '2', date: '2025-10-01', title: 'Event B' },
    { id: '3', date: '2025-10-05', title: 'Event C' },
    { id: '4', date: '2025-10-10', title: 'Event D' },
    { id: '5', date: '2025-10-10', title: 'Event E' },
    { id: '6', date: '2025-10-15', title: 'Event F' },
    { id: '7', date: '2025-10-15', title: 'Event G' },
    { id: '8', date: '2025-10-15', title: 'Event H' },
    // Added more unique data for better testing
    { id: '9', date: '2025-10-20', title: 'Event I' },
    { id: '10', date: '2025-10-20', title: 'Event J' },
    { id: '11', date: '2025-10-25', title: 'Event K' },
    { id: '12', date: '2025-10-25', title: 'Event L' },
    { id: '13', date: '2025-10-30', title: 'Event M' },
    { id: '14', date: '2025-11-01', title: 'Event N' },
    { id: '15', date: '2025-11-05', title: 'Event O' },
    { id: '16', date: '2025-11-05', title: 'Event P' },
  ];

  // Helper to find the index of the first event for a given date
  const findFirstEventIndex = useCallback((dateString) => {
    return events.findIndex(event => event.date === dateString);
  }, [events]);

  /*
   * 1. Calendar scroll logic: When a day is pressed, scroll FlatList.
   */
  const onDayPress = useCallback((day) => {
    const dateString = day.dateString;
    setCurrentDate(dateString);
    
    // Prevent FlatList's onScroll from overriding the date immediately
    isScrollingRef.current = true; 

    const index = findFirstEventIndex(dateString);

    if (index !== -1 && flatListRef.current) {
      flatListRef.current.scrollToIndex({ index, animated: true, viewPosition: 0 });
    } else {
      // If no event on that day, scroll to the next nearest event
      const nextIndex = events.findIndex(event => moment(event.date).isSameOrAfter(dateString));
      if (nextIndex !== -1 && flatListRef.current) {
         flatListRef.current.scrollToIndex({ index: nextIndex, animated: true, viewPosition: 0 });
      } else {
          // If no future events, scroll to end (optional)
          // flatListRef.current.scrollToEnd({ animated: true });
      }
    }
    
    // Reset the flag after a short delay to allow the scroll animation to start
    setTimeout(() => {
        isScrollingRef.current = false;
    }, 500); // Adjust delay as needed based on scroll animation time
  }, [events, findFirstEventIndex]);


  /*
   * 2. Event list scroll logic: When FlatList scrolls, update Calendar's date.
   */
  const handleScroll = useCallback((event) => {
    if (isScrollingRef.current) {
      return; // Ignore updates if the scroll was initiated by the calendar
    }

    const offsetY = event.nativeEvent.contentOffset.y;
    
    // Calculate the index of the first *fully* visible item (or nearly visible)
    const visibleIndex = Math.floor(offsetY / ITEM_HEIGHT);

    if (events[visibleIndex]) {
      const newDate = events[visibleIndex].date;
      if (newDate !== currentDate) {
        // Prevent recursive updates only on the date state change itself
        setCurrentDate(newDate); 
      }
    }
  }, [events, currentDate]);
  
  /*
   * 3. Utility to mark dates with events (optional but good practice)
   */
  const markedDates = events.reduce((acc, event) => {
    if (!acc[event.date]) {
      acc[event.date] = { marked: true, dotColor: 'red' };
    }
    return acc;
  }, {});

  // Set the currently selected date's style
  markedDates[currentDate] = { 
    ...(markedDates[currentDate] || {}), // Keep existing marked status
    selected: true, 
    selectedColor: 'blue' 
  };


  const renderEventItem = ({ item }) => (
    <View style={styles.eventItem}>
      <Text style={styles.eventText}>{item.title} - {item.date}</Text>
    </View>
  );

  // Function for getItemLayout optimization
  const getItemLayout = useCallback((data, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  }), []);


  return (
    <View style={styles.container}>
      <Calendar
        current={currentDate}
        onDayPress={onDayPress}
        markedDates={markedDates}
        // initial date to control what month is displayed
        initialDate={initialDate} 
        // Optional: enable scroll to change months
        enableSwipeMonths={true} 
      />
      <View style={styles.listHeader}>
        <Text style={styles.listHeaderText}>Events for: {currentDate}</Text>
      </View>
      <FlatList
        ref={flatListRef}
        data={events}
        keyExtractor={keyExtractor}
        renderItem={renderEventItem}
        onScroll={handleScroll}
        scrollEventThrottle={16} // Standard for smooth UI updates
        // getItemLayout={getItemLayout} // Performance optimization
      />
    </View>
  );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    eventItem: { 
        height: ITEM_HEIGHT, 
        padding: 10, 
        borderBottomWidth: 1, 
        borderColor: '#eee',
        justifyContent: 'center',
        backgroundColor: '#fff',
    },
    eventText: {
        fontSize: 16,
    },
    listHeader: {
        padding: 10,
        backgroundColor: '#f0f0f0',
        borderBottomWidth: 1,
        borderColor: '#ccc',
    },
    listHeaderText: {
        fontSize: 18,
        fontWeight: 'bold',
    }
});

export default CustomCalendar;