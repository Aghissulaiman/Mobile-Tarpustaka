import React from "react";
import {
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import data from "../../../data.json";
import { useWishlist } from "../../Cwishlist/WishlistContext";
import { useRouter } from "expo-router";

export default function Search() {
  const router = useRouter();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const books = data.books || [];

  const toggleWishlist = (id) => {
    if (isInWishlist(id)) removeFromWishlist(id);
    else addToWishlist(id);
  };

  const goDetail = (id) => {
    router.push(`/Home/Detail?bookId=${id}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Semua Buku</Text>
      </View>

      <FlatList
        data={books}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        renderItem={({ item }) => {
          const liked = isInWishlist(item.id);

          return (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.7}
              onPress={() => goDetail(item.id)}
            >
              <TouchableOpacity
                style={[styles.wishBtn, liked && { backgroundColor: "#FFE4EB" }]}
                onPress={(e) => {
                  e.stopPropagation();
                  toggleWishlist(item.id);
                }}
              >
                <Icon
                  name={liked ? "heart" : "heart-outline"}
                  size={20}
                  color={liked ? "#FF4081" : "#666"}
                />
              </TouchableOpacity>

              <Image source={{ uri: item.cover }} style={styles.cover} />

              <View style={styles.info}>
                <Text numberOfLines={2} style={styles.textTitle}>
                  {item.title}
                </Text>
                <Text numberOfLines={1} style={styles.textAuthor}>
                  {item.author}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  header: {
    padding: 14,
    backgroundColor: "#fff",
    elevation: 3,
  },
  title: { fontSize: 18, fontWeight: "700" },
  list: { padding: 8 },
  card: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 10,
    elevation: 3,
    overflow: "hidden",
  },
  wishBtn: {
    position: "absolute",
    right: 6,
    top: 6,
    padding: 6,
    backgroundColor: "#fff",
    borderRadius: 20,
    zIndex: 5,
  },
  cover: { width: "100%", height: 140, borderRadius: 8 },
  info: { padding: 8 },
  textTitle: { fontWeight: "700", fontSize: 14 },
  textAuthor: { fontSize: 12, color: "#666" },
});
