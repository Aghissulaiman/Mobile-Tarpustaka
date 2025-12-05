import React, { useState } from 'react';
import {
  Image,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useRouter, useLocalSearchParams } from 'expo-router';

// Import data dari file yang sama
import data from '../../../data.json';

const { width } = Dimensions.get('window');

const DetailBuku = () => {
  const router = useRouter();
  const { bookId } = useLocalSearchParams();
  
  // Cari buku berdasarkan ID
  const book = data.books.find(b => b.id === bookId);
  
  const [isFavorite, setIsFavorite] = useState(false);

  // Jika buku tidak ditemukan
  if (!book) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Icon name="arrow-left" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Detail Buku</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.emptyContainer}>
          <Icon name="book-alert" size={60} color="#ccc" />
          <Text style={styles.emptyText}>Buku tidak ditemukan</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Kembali ke Daftar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
  };

  const handleBorrowBook = () => {
    // Navigasi ke halaman konfirmasi peminjaman
    router.push({
      pathname: '/Home/Peminjaman',
      params: {
        bookId: book.id,
        bookTitle: book.title,  
        bookAuthor: book.author,
        bookCover: book.cover,
        bookCategory: book.category,
      }
    });
  };

  const shareBook = async () => {
    try {
      await Share.share({
        message: ` ${book.title} oleh ${book.author}\n\n${book.description.substring(0, 150)}...\n\nKategori: ${book.category}`,
        title: `Rekomendasi Buku: ${book.title}`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail Buku</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={shareBook} style={styles.headerButton}>
            <Icon name="share-variant" size={22} color="#333" />
          </TouchableOpacity>
          <TouchableOpacity onPress={toggleFavorite} style={styles.headerButton}>
            <Icon
              name={isFavorite ? "heart" : "heart-outline"}
              size={22}
              color={isFavorite ? "#FF4081" : "#333"}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Cover Image */}
        <View style={styles.coverContainer}>
          <Image 
            source={{ uri: book.cover }} 
            style={styles.bookCover}
            resizeMode="cover"
          />
          <View style={styles.coverGradient} />
        </View>

        {/* Book Info */}
        <View style={styles.content}>
          <Text style={styles.bookTitle}>{book.title}</Text>
          <Text style={styles.bookAuthor}>oleh {book.author}</Text>
          
          {/* Reading Time */}
          <View style={styles.readingTimeSection}>
            <Icon name="clock-outline" size={18} color="#666" />
            <Text style={styles.readingTimeText}>⏱️ {book.readingTime}</Text>
          </View>

          {/* Categories & Difficulty */}
          <View style={styles.tagsContainer}>
            <View style={styles.categoryTag}>
              <Icon name="book" size={14} color="#2196F3" />
              <Text style={styles.categoryTagText}>{book.category}</Text>
            </View>
            
            <View style={[
              styles.difficultyTag,
              { 
                backgroundColor: book.difficulty === 'Mudah' ? '#E8F5E9' :
                                book.difficulty === 'Sedang' ? '#FFF3E0' : '#FFEBEE'
              }
            ]}>
              <Text style={[
                styles.difficultyTagText,
                { 
                  color: book.difficulty === 'Mudah' ? '#4CAF50' :
                         book.difficulty === 'Sedang' ? '#FF9800' : '#F44336'
                }
              ]}>
                {book.difficulty}
              </Text>
            </View>
            
            <View style={styles.genreTag}>
              <Icon name="tag" size={14} color="#9C27B0" />
              <Text style={styles.genreTagText}>{book.genre}</Text>
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="text" size={20} color="#2196F3" />
              <Text style={styles.sectionTitle}>Deskripsi</Text>
            </View>
            <Text style={styles.description}>{book.description}</Text>
          </View>

          {/* Book Details */}
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Icon name="calendar" size={22} color="#666" />
              <View>
                <Text style={styles.detailLabel}>Tahun Terbit</Text>
                <Text style={styles.detailValue}>{book.year}</Text>
              </View>
            </View>
            
            <View style={styles.detailItem}>
              <Icon name="publish" size={22} color="#666" />
              <View>
                <Text style={styles.detailLabel}>Penerbit</Text>
                <Text style={styles.detailValue}>{book.publisher}</Text>
              </View>
            </View>
            
            <View style={styles.detailItem}>
              <Icon name="file-document" size={22} color="#666" />
              <View>
                <Text style={styles.detailLabel}>Halaman</Text>
                <Text style={styles.detailValue}>{book.pages} hlm</Text>
              </View>
            </View>
            
            <View style={styles.detailItem}>
              <Icon name="clock-outline" size={22} color="#666" />
              <View>
                <Text style={styles.detailLabel}>Waktu Baca</Text>
                <Text style={styles.detailValue}>{book.readingTime}</Text>
              </View>
            </View>
          </View>

          {/* Characters */}
          {book.characters && book.characters.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Icon name="account-group" size={20} color="#2196F3" />
                <Text style={styles.sectionTitle}>Tokoh Utama</Text>
              </View>
              <View style={styles.charactersGrid}>
                {book.characters.map((character, index) => (
                  <View key={index} style={styles.characterItem}>
                    <Icon name="account" size={16} color="#666" />
                    <Text style={styles.characterText}>{character}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Chapters */}
          {book.chapters && book.chapters.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Icon name="format-list-bulleted" size={20} color="#2196F3" />
                <Text style={styles.sectionTitle}>Daftar Bab ({book.chapters.length})</Text>
              </View>
              <View style={styles.chaptersList}>
                {book.chapters.map((chapter, index) => (
                  <View key={index} style={styles.chapterItem}>
                    <View style={styles.chapterNumber}>
                      <Text style ={styles.chapterNumberText}>{index + 1}</Text>
                    </View>
                    <Text style={styles.chapterTitle}>{chapter}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Awards */}
          {book.awards && book.awards.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Icon name="trophy" size={20} color="#FFD700" />
                <Text style={styles.sectionTitle}>Penghargaan</Text>
              </View>
              <View style={styles.awardsList}>
                {book.awards.map((award, index) => (
                  <View key={index} style={styles.awardItem}>
                    <Icon name="trophy-outline" size={18} color="#FF9800" />
                    <Text style={styles.awardText}>{award}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Fun Facts */}
          {book.funFacts && book.funFacts.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Icon name="lightbulb-on" size={20} color="#FF9800" />
                <Text style={styles.sectionTitle}>Fakta Menarik</Text>
              </View>
              <View style={styles.factsList}>
                {book.funFacts.map((fact, index) => (
                  <View key={index} style={styles.factItem}>
                    <Icon name="check-circle" size={18} color="#4CAF50" />
                    <Text style={styles.factText}>{fact}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionBar}>
        <TouchableOpacity 
          style={styles.wishlistButton}
          onPress={toggleFavorite}
        >
          <Icon
            name={isFavorite ? "heart" : "heart-outline"}
            size={24}
            color={isFavorite ? "#FF4081" : "#333"}
          />
        </TouchableOpacity>
        
        {/* Tombol Pinjam Buku */}
        <TouchableOpacity 
          style={styles.borrowButton}
          onPress={handleBorrowBook}
        >
          <Icon
            name="book-arrow-right"
            size={22}
            color="white"
          />
          <Text style={styles.borrowButtonText}>
            Pinjam Buku
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.readButton}>
          <Icon name="book-open-variant" size={20} color="white" />
          <Text style={styles.readButtonText}>Baca Online</Text>
        </TouchableOpacity>
      </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  headerButton: {
    padding: 4,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 25,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  coverContainer: {
    position: 'relative',
    height: 280,
  },
  bookCover: {
    width: '100%',
    height: '100%',
  },
  coverGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: 'linear-gradient(transparent, rgba(0,0,0,0.1))',
  },
  content: {
    backgroundColor: 'white',
    marginTop: -20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 30,
  },
  bookTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
    lineHeight: 32,
  },
  bookAuthor: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
  },
  readingTimeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 6,
  },
  readingTimeText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  categoryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  categoryTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2196F3',
  },
  difficultyTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  difficultyTagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  genreTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3E5F5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  genreTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9C27B0',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  description: {
    fontSize: 15,
    lineHeight: 24,
    color: '#555',
    textAlign: 'justify',
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: '45%',
    gap: 12,
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 12,
  },
  detailLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  charactersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  characterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 8,
    marginBottom: 6,
  },
  characterText: {
    fontSize: 13,
    color: '#555',
  },
  chaptersList: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
  },
  chapterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  chapterNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  chapterNumberText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  chapterTitle: {
    flex: 1,
    fontSize: 14,
    color: '#555',
  },
  awardsList: {
    gap: 10,
  },
  awardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  awardText: {
    flex: 1,
    fontSize: 14,
    color: '#555',
  },
  factsList: {
    gap: 12,
  },
  factItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  factText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: '#555',
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    gap: 12,
  },
  wishlistButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#eee',
  },
  borrowButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 10,
  },
  borrowButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  readButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 10,
  },
  readButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 18,
    color: '#999',
    textAlign: 'center',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default DetailBuku;