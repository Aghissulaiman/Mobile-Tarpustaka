import { useState, ReactNode, useRef } from "react";
import {
  Animated,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Dimensions
} from "react-native";
import { 
  BookOpen, Heart, History, Home, List, Menu, X, 
  Search, User, Settings, LogOut, ChevronRight,
  Bell, Clock, Bookmark, Tag
} from "lucide-react-native";
import { useRouter } from "expo-router";

interface NavbarSidebarProps {
  children: ReactNode;
}

const SCREEN_WIDTH = Dimensions.get("window").width;

export default function Navbar({ children }: NavbarSidebarProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const slide = useRef(new Animated.Value(0)).current;

  const toggleSidebar = () => {
    setOpen(!open);
    Animated.timing(slide, {
      toValue: open ? 0 : 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const translateX = slide.interpolate({
    inputRange: [0, 1],
    outputRange: [-SCREEN_WIDTH * 0.8, 0],
  });

  const handleNavigate = (route: string) => {
    toggleSidebar();
    router.push(route);
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push(`/Home/SearchPage?query=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const menuItems = [
    { label: "Beranda", icon: Home, route: "/Home/Page", color: "#0077ff" },
    { label: "Riwayat", icon: History, route: "/Home/HistoryPage", color: "#10b981" },
    { label: "Buku Dipinjam", icon: BookOpen, route: "/(tabs)/Home/ProsesPeminjaman", color: "#f59e0b" },
    { label: "Wishlist", icon: Heart, route: "/Home/WishlistPage", color: "#ef4444" },
    { label: "Kategori", icon: Tag, route: "/Home/Kategori", color: "#8b5cf6" },
    { label: "Notifikasi", icon: Bell, route: "/Home/Notifications", color: "#3b82f6" },
  ];

  const handleProfileAction = (action: string) => {
    setProfileOpen(false);
    switch(action) {
      case "profile":
        router.push("/Home/ProfilePage");
        break;
      case "settings":
        router.push("/Home/SettingsPage");
        break;
      case "logout":
        console.log("Logout pressed");
        router.replace("/login/page");
        break;
    }
  };

  return (
    <View style={styles.container}>

      {/* Backdrop untuk Sidebar */}
      {open && (
        <TouchableOpacity 
          style={styles.backdrop} 
          onPress={toggleSidebar}
          activeOpacity={0.9}
        />
      )}

      {/* Sidebar */}
      <Animated.View style={[styles.sidebar, { transform: [{ translateX }] }]}>
        <View style={styles.sidebarHeader}>
          <View style={styles.userInfo}>
            <View style={styles.avatar}>
              <User size={30} color="#0077ff" />
            </View>
            <View>
              <Text style={styles.userName}>Pengguna</Text>
              <Text style={styles.userEmail}>user@example.com</Text>
            </View>
          </View>
          <TouchableOpacity onPress={toggleSidebar} style={styles.closeButton}>
            <X size={24} color="#64748b" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.sidebarContent}>
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity 
                key={index} 
                style={styles.menuItem}
                onPress={() => handleNavigate(item.route)}
                activeOpacity={0.7}
              >
                <View style={[styles.iconContainer, { backgroundColor: `${item.color}15` }]}>
                  <Icon size={20} color={item.color} />
                </View>
                <Text style={styles.menuText}>{item.label}</Text>
                <ChevronRight size={16} color="#cbd5e1" />
              </TouchableOpacity>
            );
          })}
        </View>
        
        <View style={styles.sidebarFooter}>
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={() => handleProfileAction("logout")}
            activeOpacity={0.7}
          >
            <LogOut size={20} color="#ef4444" />
            <Text style={styles.logoutText}>Keluar</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Navbar */}
      <View style={styles.navbar}>
        <TouchableOpacity onPress={toggleSidebar} style={styles.menuButton}>
          <Menu size={26} color="white" />
        </TouchableOpacity>

        {/* Search Input */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBox}>
            <Search size={18} color="#64748b" />
            <TextInput 
              placeholder="Cari buku, penulis, kategori..." 
              style={styles.searchInput} 
              placeholderTextColor="#94a3b8"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")} hitSlop={10}>
                <X size={16} color="#94a3b8" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Profile Icon */}
        <TouchableOpacity 
          onPress={() => setProfileOpen(!profileOpen)}
          style={styles.profileButton}
          activeOpacity={0.7}
        >
          <View style={styles.profileAvatar}>
            <User size={20} color="white" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Profile Dropdown */}
      {profileOpen && (
        <>
          <TouchableOpacity 
            style={styles.backdrop}
            onPress={() => setProfileOpen(false)}
            activeOpacity={0.9}
          />
          <View style={styles.profileDropdown}>
            <View style={styles.profileHeader}>
              <View style={styles.dropdownAvatar}>
                <User size={24} color="#0077ff" />
              </View>
              <View>
                <Text style={styles.dropdownName}>Pengguna</Text>
                <Text style={styles.dropdownEmail}>user@example.com</Text>
              </View>
            </View>
            
            <View style={styles.dropdownDivider} />
            
            <TouchableOpacity 
              style={styles.profileItem}
              onPress={() => handleProfileAction("profile")}
              activeOpacity={0.7}
            >
              <User size={18} color="#475569" />
              <Text style={styles.profileText}>Profil Saya</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.profileItem}
              onPress={() => handleProfileAction("settings")}
              activeOpacity={0.7}
            >
              <Settings size={18} color="#475569" />
              <Text style={styles.profileText}>Pengaturan</Text>
            </TouchableOpacity>
            
            <View style={styles.dropdownDivider} />
            
            <TouchableOpacity 
              style={[styles.profileItem, styles.logoutItem]}
              onPress={() => handleProfileAction("logout")}
              activeOpacity={0.7}
            >
              <LogOut size={18} color="#ef4444" />
              <Text style={styles.logoutText}>Keluar</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Content */}
      <View style={styles.content}>
        {children}
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#f8fafc" 
  },

  navbar: {
    height: 90,
    backgroundColor: "#0077ff",
    paddingHorizontal: 20,
    paddingTop: 40,
    elevation: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#0077ff",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },

  menuButton: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },

  searchContainer: {
    flex: 1,
    marginHorizontal: 15,
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 42,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  searchInput: {
    flex: 1,
    color: "#1e293b",
    fontSize: 15,
    marginLeft: 10,
    fontWeight: '400',
  },

  profileButton: {
    padding: 6,
  },

  profileAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },

  sidebar: {
    position: "absolute",
    left: 0, 
    top: 0, 
    bottom: 0,
    width: SCREEN_WIDTH * 0.8,
    backgroundColor: "#ffffff",
    paddingTop: 50,
    elevation: 25,
    zIndex: 100,
    shadowColor: "#000",
    shadowOffset: {
      width: 2,
      height: 0,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
  },

  sidebarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },

  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f9ff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0f2fe',
  },

  userName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 2,
  },

  userEmail: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "400",
  },

  closeButton: {
    padding: 6,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
  },

  sidebarContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginVertical: 4,
  },

  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  menuText: { 
    flex: 1,
    fontSize: 15, 
    color: "#334155",
    fontWeight: "500",
  },

  backdrop: {
    position: "absolute",
    top: 0, 
    left: 0, 
    right: 0, 
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    zIndex: 90,
  },

  sidebarFooter: {
    position: 'absolute',
    bottom: 30,
    left: 24,
    right: 24,
  },

  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: '#fef2f2',
    borderRadius: 12,
  },

  logoutText: { 
    fontSize: 15, 
    color: "#ef4444",
    fontWeight: "600",
  },

  profileDropdown: {
    position: "absolute",
    right: 20,
    top: 95,
    width: 240,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    elevation: 15,
    zIndex: 100,
    paddingVertical: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    overflow: 'hidden',
  },

  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    paddingBottom: 12,
  },

  dropdownAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f0f9ff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0f2fe',
  },

  dropdownName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 2,
  },

  dropdownEmail: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "400",
  },

  dropdownDivider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginVertical: 8,
    marginHorizontal: 16,
  },

  profileItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    paddingHorizontal: 16,
  },

  logoutItem: {
    backgroundColor: '#fef2f2',
    marginHorizontal: 8,
    marginTop: 4,
    borderRadius: 10,
  },

  profileText: { 
    flex: 1,
    fontSize: 14, 
    color: "#475569",
    fontWeight: "500",
  },

  content: { 
    flex: 1 
  },
});