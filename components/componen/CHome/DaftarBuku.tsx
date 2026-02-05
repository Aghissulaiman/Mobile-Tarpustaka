import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';

// IMPORT HOOK WISHLIST
import { useWishlist } from '../Cwishlist/WishlistContext';

const DaftarBuku = () => {
  const router = useRouter();
  const { addToWishlist, removeFromWishlist, isInWishlist, wishlistCount } = useWishlist();
  
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // API URL
  const API_URL = 'https://books-api-green.vercel.app/books';

  // FETCH DATA DARI API
  const fetchBooks = async () => {
    try {
      setError(null);
      const response = await fetch(API_URL);
      
      if (!response.ok) {
        throw new Error(`Gagal mengambil data. Status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Transform data dari API ke format yang diharapkan oleh app
      const transformedBooks = data.map(book => ({
        id: book.id.toString(),
        title: book.title,
        author: book.author,
        cover: book.image, // API menggunakan 'image', bukan 'cover'
        category: book.category,
        // Field berikut tidak ada di API, jadi kita beri nilai default
        difficulty: book.condition === 'Baik' ? 'Mudah' : 
                   book.condition === 'Sedang' ? 'Sedang' : 'Sulit',
        rating: 4.5, // Default rating
       readingTime: book.pages
  ? `${Math.ceil(Number(book.pages) / 10)} min`
  : '30 min',

        // Simpan data asli untuk digunakan di detail
        originalData: book
      }));
      
      setBooks(transformedBooks);
      
    } catch (err) {
      console.error('Error fetching books:', err);
      setError('Gagal memuat data buku. Coba lagi nanti.');
    } finally {
      setLoading(false);
    }
  };

  // LOAD DATA PERTAMA KALI
  useEffect(() => {
    fetchBooks();
  }, []);

  // TOGGLE WISHLIST
  const toggleWishlist = (bookId) => {
    if (isInWishlist(bookId)) {
      removeFromWishlist(bookId);
    } else {
      addToWishlist(bookId);
    }
  };

  // NAVIGASI KE DETAIL
  const navigateToDetail = (book) => {
    router.push({
      pathname: '/Home/Detail',
      params: { 
        bookId: book.id,
        bookData: JSON.stringify(book.originalData)
      }
    });
  };

  // NAVIGASI KE WISHLIST PAGE
  const navigateToWishlist = () => {
    router.push('/Home/Wishlist');
  };

  const renderBookItem = ({ item }) => {
    const isInWishlistBook = isInWishlist(item.id);

    return (
      <TouchableOpacity 
        style={styles.bookCard}
        onPress={() => navigateToDetail(item)}
        activeOpacity={0.7}
      >
        {/* Wishlist Button */}
        <TouchableOpacity 
          style={[
            styles.wishlistButton,
            isInWishlistBook && styles.wishlistButtonActive
          ]}
          onPress={(e) => {
            e.stopPropagation();
            toggleWishlist(item.id);
          }}
        >
          <Icon
            name={isInWishlistBook ? "heart" : "heart-outline"}
            size={20}
            color={isInWishlistBook ? "#FF4081" : "#666"}
          />
        </TouchableOpacity>

        {/* Book Cover */}
        <Image
          source={{ uri: item.cover }}
          style={styles.bookCover}
          resizeMode="cover"
        />

        {/* Book Info */}
        <View style={styles.bookInfo}>
          <Text style={styles.bookTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.bookAuthor} numberOfLines={1}>
            {item.author}
          </Text>
          
          <View style={styles.categoryContainer}>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                router.push(`/Home/Kategori?category=${encodeURIComponent(item.category)}`);
              }}
              activeOpacity={0.7}
              style={styles.categoryTouchable}
            >
              <Text style={styles.categoryText} numberOfLines={1}>
                {item.category}
              </Text>
            </TouchableOpacity>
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

          <View style={styles.ratingContainer}>
            <Icon name="star" size={14} color="#FFD700" />
            <Text style={styles.ratingText}>
              {item.rating} • {item.readingTime}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // LOADING STATE
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Koleksi Buku</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Memuat buku...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ERROR STATE
  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Koleksi Buku</Text>
        </View>
        <View style={styles.errorContainer}>
          <Icon name="alert-circle-outline" size={50} color="#F44336" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={() => {
              setLoading(true);
              fetchBooks();
            }}
          >
            <Text style={styles.retryButtonText}>Coba Lagi</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // EMPTY STATE
  if (!books || books.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Koleksi Buku</Text>
          <View style={styles.headerRight}>
            <View style={styles.counter}>
              <Icon name="book" size={16} color="#666" />
              <Text style={styles.counterText}>0 buku</Text>
            </View>
          </View>
        </View>
        <View style={styles.emptyContainer}>
          <Icon name="book-search-outline" size={50} color="#ccc" />
          <Text style={styles.emptyText}>Tidak ada buku tersedia</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Koleksi Buku</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity 
            style={styles.counter}
          >
            <Icon name="book" size={16} color="#666" />
            <Text style={styles.counterText}>{books.length} buku</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.counter, styles.wishlistCounter]}
            onPress={navigateToWishlist}
          >
            <Icon name="heart" size={16} color="#FF4081" />
            <Text style={[styles.counterText, styles.wishlistCounterText]}>
              {wishlistCount} wishlist
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={books}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.booksList}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={styles.columnWrapper}
      />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 12,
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
  wishlistCounter: {
    backgroundColor: '#FFF0F5',
  },
  wishlistCounterText: {
    color: '#FF4081',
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
  wishlistButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 10,
    padding: 6,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 20,
    elevation: 2,
  },
  wishlistButtonActive: {
    backgroundColor: 'rgba(255, 64, 129, 0.1)',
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
  categoryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    gap: 4,
  },
  categoryText: {
    fontSize: 11,
    color: '#2196F3',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    flex: 1,
  },
  difficultyBadge: {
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
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 11,
    color: '#666',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 12,
    fontSize: 16,
    color: '#F44336',
    textAlign: 'center',
    marginBottom: 20,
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
  },
  retryButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default DaftarBuku;