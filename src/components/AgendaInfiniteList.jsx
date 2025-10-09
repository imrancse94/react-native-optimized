import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CalendarProvider, ExpandableCalendar, WeekCalendar, AgendaList } from 'react-native-calendars';

const themeColor = '#00adf5';
const lightThemeColor = '#f0f9ff';

const AgendaItem = ({ item }) => (
  <View style={styles.agendaItem}>
    <Text style={styles.agendaTitle}>{item.title}</Text>
    <Text style={styles.agendaDesc}>{item.description}</Text>
  </View>
);

const AgendaInfiniteList = ({ weekView = false, agendaItems, markedDates, loadMorePast, loadMoreFuture }) => {

  const renderItem = useCallback(({ item }) => <AgendaItem item={item} />, []);

  return (
    <CalendarProvider
      date={agendaItems[Math.floor(agendaItems.length / 2)]?.title}
      showTodayButton={false}
      theme={{ todayButtonTextColor: themeColor }}
    >
      {weekView ? (
        <WeekCalendar firstDay={1} markingType="multi-dot" markedDates={markedDates} />
      ) : (
        <ExpandableCalendar
          firstDay={1}
          markingType="multi-dot"
          markedDates={markedDates}
          theme={{
            arrowColor: themeColor,
            selectedDayBackgroundColor: '#808080',
            todayTextColor: themeColor,
          }}
        />
      )}

      <AgendaList
        sections={agendaItems}
        renderItem={renderItem}
        sectionStyle={styles.section}
        infiniteListProps={{
          itemHeight: 80,
          titleHeight: 50,
          onStartReached: loadMorePast,
          onEndReached: loadMoreFuture,
        }}
      />
    </CalendarProvider>
  );
};

export default AgendaInfiniteList;

const styles = StyleSheet.create({
  section: { backgroundColor: lightThemeColor, paddingHorizontal: 16, paddingVertical: 6 },
  agendaItem: { backgroundColor: '#fff', marginHorizontal: 16, marginVertical: 6, borderRadius: 8, padding: 12, elevation: 2 },
  agendaTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  agendaDesc: { fontSize: 14, color: '#666', marginTop: 4 },
});
