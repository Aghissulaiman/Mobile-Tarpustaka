import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// IMPORT DATA
import data from '@/data.json';

const CategoryBooks = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // DECODE PARAMETER YANG DIBERIKAN
  const categoryName = params.category ? decodeURIComponent(params.category) : '';

  console.log('CategoryBooks params:', params);
  console.log('Decoded categoryName:', categoryName);

  const books = data.books || [];

  // FILTER BUKU BERDASARKAN KATEGORI
  const filteredBooks = books.filter(book =>
    book.category === categoryName
  );

  console.log('filteredBooks:', filteredBooks);
  console.log('All books categories:', books.map(book => ({ title: book.title, category: book.category })));
  
  const navigateToDetail = (bookId) => {
    router.push(`/Home/Detail?bookId=${bookId}`);
  };
  
  const renderBookItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.bookCard}
      onPress={() => navigateToDetail(item.id)}
      activeOpacity={0.7}
    >
      <Image
        source={{ uri: item.cover }}
        style={styles.bookCover}
        resizeMode="cover"
      />
      
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.bookAuthor} numberOfLines={1}>
          {item.author}
        </Text>
        
        <View style={styles.ratingContainer}>
          <Icon name="star" size={14} color="#FFD700" />
          <Text style={styles.ratingText}>
            {item.rating} • {item.readingTime}
          </Text>
        </View>
        
        <View style={[
          styles.difficultyBadge,
          { 
            backgroundColor: item.difficulty === 'Mudah' ? '#4CAF50' :
                            item.difficulty === 'Sedang' ? '#FF9800' : '#F44336'
          }
        ]}>
          <Text style={styles.difficultyText}>{item.difficulty}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        
        <View style={styles.headerTitleContainer}>
          <View style={[styles.categoryIcon, { backgroundColor: '#2196F3' }]}>
            <Icon name="tag" size={18} color="white" />
          </View>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {categoryName}
          </Text>
        </View>
        
        <View style={styles.counter}>
          <Icon name="book" size={16} color="#666" />
          <Text style={styles.counterText}>{filteredBooks.length} buku</Text>
        </View>
      </View>
      
      {filteredBooks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="book-search-outline" size={50} color="#ccc" />
          <Text style={styles.emptyText}>
            Tidak ada buku dalam kategori "{categoryName}"
          </Text>
          <Text style={styles.helpText}>
            Coba periksa apakah nama kategori sesuai dengan data
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredBooks}
          renderItem={renderBookItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.booksList}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={styles.columnWrapper}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  backButton: {
    marginRight: 12,
  },
  headerTitleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  counterText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  booksList: {
    padding: 8,
    paddingBottom: 20,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  bookCard: {
    flex: 1,
    margin: 4,
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    maxWidth: '48%',
    minWidth: '48%',
  },
  bookCover: {
    width: '100%',
    height: 150,
    backgroundColor: '#f0f0f0',
  },
  bookInfo: {
    padding: 12,
  },
  bookTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    lineHeight: 18,
  },
  bookAuthor: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 11,
    color: '#666',
  },
  difficultyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    minWidth: 50,
    alignItems: 'center',
  },
  difficultyText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});

export default CategoryBooks;