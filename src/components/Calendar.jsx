import React, { useState, useEffect } from 'react';
import { SafeAreaView, ActivityIndicator, View } from 'react-native';
import AgendaInfiniteList from './AgendaInfiniteList';

export default function Calendar() {
  const [agendaItems, setAgendaItems] = useState([]);
  const [markedDates, setMarkedDates] = useState({});
  const [loading, setLoading] = useState(true);

  const [loadingTop, setLoadingTop] = useState(false);
  const [loadingBottom, setLoadingBottom] = useState(false);

  const [startOffset, setStartOffset] = useState(-15); // past
  const [endOffset, setEndOffset] = useState(15);      // future
  const INITIAL_LOAD = 30;
  const PAGE_SIZE = 20;

  // Fetch data from API
  const fetchAgendaItems = async (offset, count) => {
    try {
      const res = await fetch(`http://localhost:4000/agenda?offset=${offset}&count=${count}`);
      const data = await res.json();
      console.log('Fetched agenda items:', data);
      return data; // { agendaItems: [], markedDates: {} }
    } catch (err) {
      console.error('Failed to fetch agenda:', err);
      return { agendaItems: [], markedDates: {} };
    }
  };

  // Initial load
  useEffect(() => {
    (async () => {
      const data = await fetchAgendaItems(startOffset, INITIAL_LOAD);
      setAgendaItems(data.agendaItems);
      setMarkedDates(data.markedDates);
      setLoading(false);
    })();
  }, []);

  // Load more past items (scroll top)
  const loadMorePast = async () => {
    if (loadingTop) return;
    setLoadingTop(true);

    const data = await fetchAgendaItems(startOffset - PAGE_SIZE, PAGE_SIZE);
    setAgendaItems(prev => [...data.agendaItems, ...prev]);
    setMarkedDates(prev => ({ ...data.markedDates, ...prev }));
    setStartOffset(prev => prev - PAGE_SIZE);

    setLoadingTop(false);
  };

  // Load more future items (scroll bottom)
  const loadMoreFuture = async () => {
    if (loadingBottom) return;
    setLoadingBottom(true);

    const data = await fetchAgendaItems(endOffset, PAGE_SIZE);
    setAgendaItems(prev => [...prev, ...data.agendaItems]);
    setMarkedDates(prev => ({ ...prev, ...data.markedDates }));
    setEndOffset(prev => prev + PAGE_SIZE);

    setLoadingBottom(false);
  };

  if (loading) {
    return <ActivityIndicator size="large" style={{ flex: 1, justifyContent: 'center' }} />;
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <AgendaInfiniteList
        weekView={false}
        agendaItems={agendaItems}
        markedDates={markedDates}
        loadMorePast={loadMorePast}
        loadMoreFuture={loadMoreFuture}
        renderTopSpinner={() =>
          loadingTop ? (
            <View style={{ paddingVertical: 10 }}>
              <ActivityIndicator size="small" color="#000" />
            </View>
          ) : null
        }
        renderBottomSpinner={() =>
          loadingBottom ? (
            <View style={{ paddingVertical: 10 }}>
              <ActivityIndicator size="small" color="#000" />
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}
