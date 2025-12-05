import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const ConfirmPeminjaman = () => {
  const router = useRouter();
  const params = useLocalSearchParams();

  // Data buku dari halaman sebelumnya
  const bookData = {
    id: params.bookId || 'N/A',
    title: params.bookTitle || 'Judul Buku Tidak Tersedia',
    author: params.bookAuthor || 'Penulis Tidak Tersedia',
    cover: typeof params.bookCover === 'string' ? params.bookCover : 'https://via.placeholder.com/150x200?text=No+Cover',
    category: params.bookCategory || 'Kategori Tidak Tersedia',
  };

  // Jika tidak ada data buku, tampilkan pesan error
  if (!params.bookId) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
            <Icon name="arrow-left" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Konfirmasi Peminjaman</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={60} color="#F44336" />
          <Text style={styles.errorTitle}>Data Buku Tidak Ditemukan</Text>
          <Text style={styles.errorMessage}>
            Tidak ada informasi buku yang tersedia untuk konfirmasi peminjaman.
          </Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Kembali</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Data dummy user
  const userData = {
    name: "Andi Wijaya",
    email: "andi.wijaya@email.com",
    phone: "+62 812-3456-7890",
    memberId: "MBR-2024-00123",
    address: "Jl. Merdeka No. 123, Jakarta",
  };

  // State untuk form
  const [lamaPinjam, setLamaPinjam] = useState('7');
  const [tanggalPinjam, setTanggalPinjam] = useState(new Date().toLocaleDateString('id-ID'));
  const [catatan, setCatatan] = useState('');

  // Data opsi lama pinjam
  const pinjamOptions = [
    { label: '7 Hari', value: '7' },
    { label: '14 Hari', value: '14' },
    { label: '30 Hari', value: '30' },
    { label: '60 Hari', value: '60' },
  ];

  const handleConfirmBorrow = async () => {
    Alert.alert(
      'Konfirmasi Peminjaman',
      `Apakah Anda yakin ingin meminjam buku "${bookData.title}" untuk ${lamaPinjam} hari?`,
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Konfirmasi',
          onPress: async () => {
            try {
              // Calculate return date
              const borrowDate = new Date();
              const returnDate = new Date();
              returnDate.setDate(borrowDate.getDate() + parseInt(lamaPinjam));

              // Create borrowed book object
              const borrowedBook = {
                id: `${bookData.id}_${Date.now()}`, // Unique ID
                bookId: bookData.id,
                bookTitle: bookData.title,
                bookAuthor: bookData.author,
                bookCover: bookData.cover,
                bookCategory: bookData.category,
                borrowDate: borrowDate.toLocaleDateString('id-ID'),
                returnDate: returnDate.toLocaleDateString('id-ID'),
                daysRemaining: parseInt(lamaPinjam),
                duration: `${lamaPinjam} hari`,
                notes: catatan || undefined,
                status: 'active' as const,
              };

              // Get existing borrowed books
              const STORAGE_KEY = '@borrowed_books';
              const existingBooks = await AsyncStorage.getItem(STORAGE_KEY);
              const booksArray = existingBooks ? JSON.parse(existingBooks) : [];

              // Add new book to array
              booksArray.push(borrowedBook);

              // Save back to AsyncStorage
              await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(booksArray));

              Alert.alert(
                'Berhasil!',
                `Peminjaman buku "${bookData.title}" berhasil diproses. Buku akan muncul di daftar buku dipinjam.`,
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      router.push('/Home/ProsesPeminjaman');
                    },
                  },
                ]
              );
            } catch (error) {
              console.error('Error saving borrowed book:', error);
              Alert.alert(
                'Error',
                'Terjadi kesalahan saat menyimpan data peminjaman. Silakan coba lagi.'
              );
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Konfirmasi Peminjaman</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Section: Informasi Buku */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="book-information-variant" size={22} color="#2196F3" />
            <Text style={styles.sectionTitle}>Informasi Buku</Text>
          </View>
          
          <View style={styles.bookInfoCard}>
            <Image 
              source={{ uri: bookData.cover }} 
              style={styles.bookCoverSmall}
            />
            <View style={styles.bookDetails}>
              <Text style={styles.bookTitle}>{bookData.title}</Text>
              <Text style={styles.bookAuthor}>{bookData.author}</Text>
              <View style={styles.categoryBadge}>
                <Icon name="book" size={14} color="#2196F3" />
                <Text style={styles.categoryText}>{bookData.category}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Section: Informasi Peminjam */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="account" size={22} color="#4CAF50" />
            <Text style={styles.sectionTitle}>Informasi Peminjam</Text>
          </View>
          
          <View style={styles.userInfoCard}>
            <View style={styles.userInfoItem}>
              <Icon name="account-circle" size={20} color="#666" />
              <View style={styles.userInfoText}>
                <Text style={styles.userInfoLabel}>Nama Lengkap</Text>
                <Text style={styles.userInfoValue}>{userData.name}</Text>
              </View>
            </View>
            
            <View style={styles.userInfoItem}>
              <Icon name="email" size={20} color="#666" />
              <View style={styles.userInfoText}>
                <Text style={styles.userInfoLabel}>Email</Text>
                <Text style={styles.userInfoValue}>{userData.email}</Text>
              </View>
            </View>
            
            <View style={styles.userInfoItem}>
              <Icon name="phone" size={20} color="#666" />
              <View style={styles.userInfoText}>
                <Text style={styles.userInfoLabel}>Nomor Telepon</Text>
                <Text style={styles.userInfoValue}>{userData.phone}</Text>
              </View>
            </View>
            
            <View style={styles.userInfoItem}>
              <Icon name="card-account-details" size={20} color="#666" />
              <View style={styles.userInfoText}>
                <Text style={styles.userInfoLabel}>ID Member</Text>
                <Text style={styles.userInfoValue}>{userData.memberId}</Text>
              </View>
            </View>
            
            <View style={styles.userInfoItem}>
              <Icon name="home" size={20} color="#666" />
              <View style={styles.userInfoText}>
                <Text style={styles.userInfoLabel}>Alamat</Text>
                <Text style={styles.userInfoValue}>{userData.address}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Section: Detail Peminjaman */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="calendar-clock" size={22} color="#FF9800" />
            <Text style={styles.sectionTitle}>Detail Peminjaman</Text>
          </View>
          
          <View style={styles.formCard}>
            {/* Lama Pinjam */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Lama Pinjam</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={lamaPinjam}
                  onValueChange={(itemValue) => setLamaPinjam(itemValue)}
                  style={styles.picker}
                >
                  {pinjamOptions.map((option) => (
                    <Picker.Item 
                      key={option.value} 
                      label={option.label} 
                      value={option.value} 
                    />
                  ))}
                </Picker>
              </View>
            </View>

            {/* Tanggal Pinjam */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Tanggal Pinjam</Text>
              <View style={styles.dateDisplay}>
                <Icon name="calendar" size={20} color="#666" />
                <Text style={styles.dateText}>{tanggalPinjam}</Text>
              </View>
            </View>

            {/* Tanggal Kembali (Auto Calculate) */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Tanggal Kembali</Text>
              <View style={styles.dateDisplay}>
                <Icon name="calendar-check" size={20} color="#4CAF50" />
                <Text style={[styles.dateText, { color: '#4CAF50' }]}>
                  {(() => {
                    const returnDate = new Date();
                    returnDate.setDate(returnDate.getDate() + parseInt(lamaPinjam));
                    return returnDate.toLocaleDateString('id-ID');
                  })()}
                </Text>
              </View>
            </View>

            {/* Catatan */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Catatan (Opsional)</Text>
              <TextInput
                style={styles.textInput}
                value={catatan}
                onChangeText={setCatatan}
                placeholder="Tambahkan catatan untuk peminjaman..."
                multiline
                numberOfLines={3}
              />
            </View>
          </View>
        </View>

        {/* Terms and Conditions */}
        <View style={styles.termsContainer}>
          <Icon name="information" size={18} color="#666" />
          <Text style={styles.termsText}>
            Dengan mengkonfirmasi, saya setuju dengan syarat dan ketentuan peminjaman buku.
          </Text>
        </View>

        {/* Spacer for button */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionBar}>
        <TouchableOpacity 
          style={styles.cancelButton}
          onPress={() => router.back()}
        >
          <Icon name="close" size={20} color="#666" />
          <Text style={styles.cancelButtonText}>Batal</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.confirmButton}
          onPress={handleConfirmBorrow}
        >
          <Icon name="check-circle" size={20} color="white" />
          <Text style={styles.confirmButtonText}>Konfirmasi Pinjam</Text>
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
  },
  headerButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  bookInfoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  bookCoverSmall: {
    width: 70,
    height: 100,
    borderRadius: 8,
    marginRight: 16,
  },
  bookDetails: {
    flex: 1,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    gap: 6,
  },
  categoryText: {
    fontSize: 12,
    color: '#2196F3',
    fontWeight: '500',
  },
  userInfoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  userInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  userInfoText: {
    flex: 1,
  },
  userInfoLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  userInfoValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    width: '100%',
  },
  dateDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 10,
  },
  dateText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
    backgroundColor: '#f8f9fa',
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  totalRow: {
    borderBottomWidth: 0,
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFF9C4',
    padding: 12,
    borderRadius: 8,
    gap: 10,
    marginTop: 20,
  },
  termsText: {
    flex: 1,
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingHorizontal: 16,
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
  cancelButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  confirmButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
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

export default ConfirmPeminjaman;