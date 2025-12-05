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
  Search, User, Settings, LogOut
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
      duration: 250,
      useNativeDriver: true,
    }).start();
  };

  const translateX = slide.interpolate({
    inputRange: [0, 1],
    outputRange: [-SCREEN_WIDTH * 0.7, 0],
  });

  const handleNavigate = (route: string) => {
    toggleSidebar();
    router.push(route);
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      // Navigate ke halaman search dengan query parameter
      router.push(`/Home/SearchPage?query=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery(""); // Clear search after navigation
    }
  };

  const menuItems = [
    { label: "Home", icon: Home, route: "/Home/Page" },
    { label: "History", icon: History, route: "/Home/HistoryPage" },
    { label: "Buku Dipinjam", icon: BookOpen, route: "/Home/Peminjaman" },
    { label: "Wishlist Buku", icon: Heart, route: "/Home/WishlistPage" },
    { label: "Kategori", icon: List, route: "/Home/Kategori" },
    { label: "Daftar Buku", icon: BookOpen, route: "/Home/DaftarBuku" },
  ];

  const handleProfileAction = (action: string) => {
    setProfileOpen(false);
    switch(action) {
      case "profile":
        router.push("/Home/Profile");
        break;
      case "settings":
        router.push("/Home/Pengaturan");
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
        <TouchableOpacity style={styles.backdrop} onPress={toggleSidebar} />
      )}

      {/* Sidebar */}
      <Animated.View style={[styles.sidebar, { transform: [{ translateX }] }]}>
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarTitle}>Menu</Text>
          <TouchableOpacity onPress={toggleSidebar} style={styles.closeButton}>
            <X size={24} color="#333" />
          </TouchableOpacity>
        </View>
        
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <TouchableOpacity 
              key={index} 
              style={styles.menuItem}
              onPress={() => handleNavigate(item.route)}
            >
              <Icon size={22} color="#333" />
              <Text style={styles.menuText}>{item.label}</Text>
            </TouchableOpacity>
          );
        })}
      </Animated.View>

      {/* Navbar */}
      <View style={styles.navbar}>
        <TouchableOpacity onPress={toggleSidebar} style={styles.menuButton}>
          {open ? <X size={28} color="white" /> : <Menu size={28} color="white" />}
        </TouchableOpacity>

        {/* Search Input */}
        <View style={styles.searchBox}>
          <TouchableOpacity onPress={handleSearch}>
            <Search size={18} color="#555" style={{ marginRight: 6 }} />
          </TouchableOpacity>
          <TextInput 
            placeholder="Cari buku..." 
            style={styles.searchInput} 
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <X size={16} color="#999" />
            </TouchableOpacity>
          )}
        </View>

        {/* Profile Icon */}
        <TouchableOpacity 
          onPress={() => setProfileOpen(!profileOpen)}
          style={styles.profileButton}
        >
          <User size={26} color="white" />
        </TouchableOpacity>
      </View>

      {/* Profile Dropdown */}
      {profileOpen && (
        <>
          <TouchableOpacity 
            style={styles.backdrop}
            onPress={() => setProfileOpen(false)}
          />
          <View style={styles.profileDropdown}>
            <TouchableOpacity 
              style={styles.profileItem}
              onPress={() => handleProfileAction("profile")}
            >
              <User size={18} color="#333" style={{ marginRight: 10 }} />
              <Text style={styles.profileText}>Profile</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.profileItem}
              onPress={() => handleProfileAction("settings")}
            >
              <Settings size={18} color="#333" style={{ marginRight: 10 }} />
              <Text style={styles.profileText}>Pengaturan</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.profileItem}
              onPress={() => handleProfileAction("logout")}
            >
              <LogOut size={18} color="red" style={{ marginRight: 10 }} />
              <Text style={[styles.profileText, { color: "red" }]}>Log Out</Text>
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
    backgroundColor: "#eef2f5" 
  },

  navbar: {
    height: 80,
    backgroundColor: "#0077ff",
    paddingHorizontal: 16,
    paddingTop: 20,
    elevation: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  menuButton: {
    padding: 8,
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    flex: 1,
    marginHorizontal: 15,
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 38,
  },

  searchInput: {
    flex: 1,
    color: "#000",
    fontSize: 14,
  },

  profileButton: {
    padding: 8,
  },

  sidebar: {
    position: "absolute",
    left: 0, 
    top: 0, 
    bottom: 0,
    width: SCREEN_WIDTH * 0.7,
    backgroundColor: "#fff",
    paddingTop: 50,
    elevation: 20,
    zIndex: 50,
  },

  sidebarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    marginBottom: 10,
  },

  sidebarTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#333",
  },

  closeButton: {
    padding: 5,
  },

  backdrop: {
    position: "absolute",
    top: 0, 
    left: 0, 
    right: 0, 
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.3)",
    zIndex: 40,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginHorizontal: 10,
    marginVertical: 2,
  },

  menuText: { 
    fontSize: 16, 
    color: "#333",
    fontWeight: "500",
  },

  profileDropdown: {
    position: "absolute",
    right: 16,
    top: 85,
    width: 180,
    backgroundColor: "#fff",
    borderRadius: 10,
    elevation: 10,
    zIndex: 70,
    paddingVertical: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },

  profileItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    paddingHorizontal: 15,
  },

  profileText: { 
    fontSize: 15, 
    color: "#333",
    fontWeight: "500",
  },

  content: { 
    flex: 1 
  },
});