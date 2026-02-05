import { IconSymbol } from "@/components/ui/icon-symbol";
import { Tabs } from "expo-router";
import React from "react";
import { View, StyleSheet, Text } from "react-native";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        // Warna tab
        tabBarActiveTintColor: "#0077ff", 
        tabBarInactiveTintColor: "#94a3b8",
        
        // Sembunyikan header
        headerShown: false,
        
        // STYLE TAB BAR
        tabBarStyle: {
          backgroundColor: "#ffffff",
          borderTopWidth: 0,
          height: 80,
          paddingHorizontal: 10,
          paddingBottom: 0,
          paddingTop: 10,
          elevation: 0,
          shadowColor: "transparent",
          position: 'relative',
          shadowOpacity: 0,
        },
        
        // Style label tab
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "500",
          marginTop: 4, // Atur margin atas untuk label
        },
        
        // Style icon tab
        tabBarIconStyle: {
          marginBottom: 0,
        },
      }}
    >
      {/* TAB PEMINJAMAN */}
      <Tabs.Screen
        name="Home/ProsesPeminjaman"
        options={{
          title: "Peminjaman",
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.tabIconWrapper, focused && styles.tabIconWrapperActive]}>
              <IconSymbol
                size={24}
                name={focused ? "book.fill" : "book"}
                color={focused ? "#0077ff" : color}
              />
            </View>
          ),
        }}
      />
      
      {/* TAB SEARCH */}
      <Tabs.Screen
        name="Home/SearchPage"
        options={{
          title: "Search",
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.tabIconWrapper, focused && styles.tabIconWrapperActive]}>
              <IconSymbol
                size={24}
                name={focused ? "magnifyingglass.fill" : "magnifyingglass"}
                color={focused ? "#0077ff" : color}
              />
            </View>
          ),
        }}
      />
      
      {/* TAB HOME (CENTER) */}
      <Tabs.Screen
        name="Home/Page"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.centerTabWrapper}>
              <View style={[styles.centerTabContainer, focused && styles.centerTabContainerActive]}>
                <IconSymbol
                  size={28}
                  name="house.fill"
                  color={focused ? "#ffffff" : "#0077ff"}
                />
              </View>
              {/* Label custom untuk tab tengah */}
              <View style={styles.centerTabLabel}>
                <Text style={[
                  styles.centerTabLabelText,
                  { color: focused ? "#0077ff" : "#94a3b8" }
                ]}>
                  Home
                </Text>
              </View>
            </View>
          ),
          // Hilangkan label default
          tabBarLabel: () => null,
        }}
      />
      
      {/* TAB PROFILE */}
      <Tabs.Screen
        name="Home/ProfilePage"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.tabIconWrapper, focused && styles.tabIconWrapperActive]}>
              <IconSymbol
                size={24}
                name={focused ? "person.crop.circle.fill" : "person.crop.circle"}
                color={focused ? "#0077ff" : color}
              />
            </View>
          ),
        }}
      />
      
      {/* TAB SETTINGS */}
      <Tabs.Screen
        name="Home/SettingsPage"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.tabIconWrapper, focused && styles.tabIconWrapperActive]}>
              <IconSymbol
                size={24}
                name={focused ? "gear.fill" : "gear"}
                color={focused ? "#0077ff" : color}
              />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  // Style untuk tab biasa
  tabIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4, // Tambah margin atas
  },
  tabIconWrapperActive: {
    backgroundColor: 'rgba(0, 119, 255, 0.1)',
  },
  
  // Style untuk tab tengah
  centerTabWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 0,
  },
  centerTabContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#0077ff',
    marginBottom: 0, // Hapus margin bawah
    shadowColor: '#0077ff',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  centerTabContainerActive: {
    backgroundColor: '#0077ff',
    transform: [{ scale: 1.05 }],
    shadowColor: '#0077ff',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  centerTabLabel: {
    marginTop: 4, // Spasi antara icon dan label
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerTabLabelText: {
    fontSize: 11,
    fontWeight: '500',
  },
});