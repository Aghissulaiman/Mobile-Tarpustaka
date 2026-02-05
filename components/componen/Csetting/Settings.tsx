import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Switch, Modal, ScrollView, Alert } from 'react-native';
import { User, Lock, Bell, Globe, Moon, HelpCircle, FileText, Heart, BookOpen, History, LogOut, ChevronRight, X, Check } from 'lucide-react-native';
import { useRouter } from 'expo-router'; // PAKAI useRouter bukan useNavigation

export default function EnhancedSettings() {
  const router = useRouter(); // Pakai useRouter dari expo-router
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [popupContent, setPopupContent] = useState({ title: '', message: '' });

  const openPopup = (title, message) => {
    setPopupContent({ title, message });
    setShowPopup(true);
  };

  const menuSections = [
    {
      title: 'Perpustakaan',
      items: [
        { 
          label: 'History Peminjaman', 
          icon: History, 
          type: 'navigate',
          color: '#0077ff',
          route: '/Home/HistoryPage' // PAKAI 'route' bukan 'screen'
        },
        { 
          label: 'Wishlist Buku', 
          icon: Heart, 
          type: 'navigate',
          color: '#ff3b8f',
          route: '/Home/WishlistPage' // PAKAI 'route' bukan 'screen'
        },
        { 
          label: 'Buku Dipinjam', 
          icon: BookOpen, 
          type: 'navigate',
          color: '#00c853',
          route: '/Home/Peminjaman' // PAKAI 'route' bukan 'screen'
        },
      ]
    },
    {
      title: 'Akun & Preferensi',
      items: [
        { 
          label: 'Akun Saya', 
          icon: User, 
          type: 'navigate',
          color: '#0077ff',
          route: '/(tabs)/Home/ProfilePage'
        },
        { 
          label: 'Keamanan', 
          icon: Lock, 
          type: 'popup',
          color: '#ff6b00',
          message: 'Fitur keamanan mencakup:\n• Ubah Password\n• Verifikasi 2 Faktor\n• Aktivitas Login\n• Perangkat Terpercaya'
        },
        { 
          label: 'Notifikasi', 
          icon: Bell, 
          type: 'switch',
          color: '#ffc107',
          value: notifEnabled,
          onChange: setNotifEnabled
        },
        { 
          label: 'Bahasa', 
          icon: Globe, 
          type: 'popup',
          color: '#00bcd4',
          message: 'Bahasa yang tersedia:\n• Bahasa Indonesia\n• English\n• العربية\n• 中文'
        },
        { 
          label: 'Mode Gelap', 
          icon: Moon, 
          type: 'switch',
          color: '#673ab7',
          value: darkMode,
          onChange: setDarkMode
        },
      ]
    },
    {
      title: 'Lainnya',
      items: [
        { 
          label: 'Syarat & Ketentuan', 
          icon: FileText, 
          type: 'popup',
          color: '#607d8b',
          message: 'Dengan menggunakan aplikasi ini, Anda menyetujui:\n\n• Kebijakan Privasi\n• Aturan Peminjaman\n• Ketentuan Layanan\n• Hak Cipta Konten'
        },
        { 
          label: 'Bantuan & Dukungan', 
          icon: HelpCircle, 
          type: 'popup',
          color: '#4caf50',
          message: 'Butuh bantuan?\n\nEmail: support@perpus.id\nWhatsApp: +62 812-3456-7890\nJam Kerja: Senin-Jumat, 08:00-17:00'
        },
      ]
    }
  ];

  const handleItemPress = (item) => {
    if (item.type === 'popup') {
      openPopup(item.label, item.message);
    } else if (item.type === 'navigate') {
      // PAKAI router.push() untuk navigasi
      router.push(item.route);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Konfirmasi',
      'Apakah Anda yakin ingin keluar dari akun?',
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Keluar', style: 'destructive', onPress: () => {
          // Navigasi ke halaman login setelah logout
          router.replace('/login/page');
        }}
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}


      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {menuSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            
            <View style={styles.card}>
              {section.items.map((item, itemIndex) => {
                const Icon = item.icon;
                const isLast = itemIndex === section.items.length - 1;

                return (
                  <View key={itemIndex}>
                    <TouchableOpacity
                      onPress={() => handleItemPress(item)}
                      disabled={item.type === 'switch'}
                      activeOpacity={0.7}
                      style={styles.menuItem}
                    >
                      <View style={styles.menuLeft}>
                        <View style={[styles.iconContainer, { backgroundColor: item.color + '15' }]}>
                          <Icon size={22} color={item.color} />
                        </View>
                        <Text style={styles.menuLabel}>{item.label}</Text>
                      </View>

                      {item.type === 'switch' ? (
                        <Switch
                          value={item.value}
                          onValueChange={item.onChange}
                          trackColor={{ false: '#d1d5db', true: '#0077ff' }}
                          thumbColor="#fff"
                        />
                      ) : (
                        <ChevronRight size={20} color="#9ca3af" />
                      )}
                    </TouchableOpacity>
                    {!isLast && <View style={styles.divider} />}
                  </View>
                );
              })}
            </View>
          </View>
        ))}

        {/* Logout Button */}
        <TouchableOpacity 
          onPress={handleLogout}
          style={styles.logoutButton}
          activeOpacity={0.7}
        >
          <LogOut size={20} color="#ef4444" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        {/* Version Info */}
        <Text style={styles.versionText}>
          Versi 1.0.0 • © 2024 Perpustakaan Digital
        </Text>
      </ScrollView>

      {/* Popup Modal */}
      <Modal
        visible={showPopup}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPopup(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{popupContent.title}</Text>
              <TouchableOpacity
                onPress={() => setShowPopup(false)}
                style={styles.closeButton}
              >
                <X size={24} color="#9ca3af" />
              </TouchableOpacity>
            </View>

            {/* Content */}
            <View style={styles.modalBody}>
              <Text style={styles.modalMessage}>{popupContent.message}</Text>
            </View>

            {/* Footer */}
            <View style={styles.modalFooter}>
              <TouchableOpacity
                onPress={() => setShowPopup(false)}
                style={styles.modalButton}
                activeOpacity={0.8}
              >
                <Check size={20} color="#fff" />
                <Text style={styles.modalButtonText}>Mengerti</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4ff',
  },
  header: {
    backgroundColor: '#0077ff',
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#bfdbfe',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#f3f4f6',
    marginLeft: 68,
  },
  logoutButton: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  logoutText: {
    fontSize: 16,
    color: '#ef4444',
    fontWeight: '600',
    marginLeft: 8,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 24,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  modalMessage: {
    fontSize: 15,
    color: '#4b5563',
    lineHeight: 24,
  },
  modalFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  modalButton: {
    backgroundColor: '#0077ff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
});