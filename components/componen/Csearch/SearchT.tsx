import React, { useState, useEffect, useMemo } from "react";
import {
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  ScrollView,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import data from "../../../data.json";
import { useWishlist } from "../Cwishlist/WishlistContext";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function SearchPage() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const books = data.books || [];
  
  // States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Semua");

  // Get query from params
  useEffect(() => {
    if (params.query) {
      setSearchQuery(params.query as string);
    }
  }, [params.query]);

  // Get unique categories
  const categories = useMemo(() => {
    return ["Semua", ...new Set(books.map(book => book.category))];
  }, [books]);

  // Filter books
  const filteredBooks = useMemo(() => {
    let filtered = books;

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        book =>
          book.title.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query) ||
          book.category.toLowerCase().includes(query)
      );
    }

    // Filter by category
    if (selectedCategory !== "Semua") {
      filtered = filtered.filter(book => book.category === selectedCategory);
    }

    // Filter by difficulty
    if (selectedDifficulty !== "Semua") {
      filtered = filtered.filter(book => book.difficulty === selectedDifficulty);
    }

    return filtered;
  }, [books, searchQuery, selectedCategory, selectedDifficulty]);

  const toggleWishlist = (id: string) => {
    if (isInWishlist(id)) removeFromWishlist(id);
    else addToWishlist(id);
  };

  const goDetail = (id: string) => {
    router.push(`/Home/Detail?bookId=${id}`);
  };

  const renderCategoryChip = (category: string) => (
    <TouchableOpacity
      key={category}
      style={[
        styles.chip,
        selectedCategory === category && styles.chipActive
      ]}
      onPress={() => setSelectedCategory(category)}
    >
      <Text style={[
        styles.chipText,
        selectedCategory === category && styles.chipTextActive
      ]}>
        {category}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Search */}
      <View style={styles.header}>
  
        {/* Category Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContainer}
        >
          {categories.map(renderCategoryChip)}
        </ScrollView>

        {/* Difficulty Filter */}
        <View style={styles.difficultyFilter}>
          {["Semua", "Mudah", "Sedang", "Sulit"].map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.difficultyButton,
                selectedDifficulty === level && styles.difficultyButtonActive
              ]}
              onPress={() => setSelectedDifficulty(level)}
            >
              <Text style={[
                styles.difficultyButtonText,
                selectedDifficulty === level && styles.difficultyButtonTextActive
              ]}>
                {level}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Results Count */}
        <View style={styles.resultsBar}>
          <Text style={styles.resultsText}>
            {filteredBooks.length} buku ditemukan
          </Text>
          {(selectedCategory !== "Semua" || selectedDifficulty !== "Semua" || searchQuery) && (
            <TouchableOpacity 
              onPress={() => {
                setSearchQuery("");
                setSelectedCategory("Semua");
                setSelectedDifficulty("Semua");
              }}
              style={styles.clearButton}
            >
              <Text style={styles.clearButtonText}>Reset Filter</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Books List */}
      {filteredBooks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="book-search-outline" size={80} color="#ddd" />
          <Text style={styles.emptyText}>Tidak ada buku ditemukan</Text>
          <Text style={styles.emptySubtext}>
            Coba ubah kata kunci atau filter pencarian
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredBooks}
          keyExtractor={(item) => item.id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          columnWrapperStyle={styles.columnWrapper}
          renderItem={({ item }) => {
            const liked = isInWishlist(item.id);

            return (
              <TouchableOpacity
                style={styles.card}
                activeOpacity={0.7}
                onPress={() => goDetail(item.id)}
              >
                <TouchableOpacity
                  style={[styles.wishBtn, liked && styles.wishBtnActive]}
                  onPress={(e) => {
                    e.stopPropagation();
                    toggleWishlist(item.id);
                  }}
                >
                  <Icon
                    name={liked ? "heart" : "heart-outline"}
                    size={22}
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

                  <View style={styles.metaContainer}>
                    <Text style={styles.categoryBadge} numberOfLines={1}>
                      {item.category}
                    </Text>
                    <View style={[
                      styles.difficultyBadge,
                      {
                        backgroundColor:
                          item.difficulty === "Mudah" ? "#4CAF50" :
                          item.difficulty === "Sedang" ? "#FF9800" : "#F44336"
                      }
                    ]}>
                      <Text style={styles.difficultyBadgeText}>
                        {item.difficulty}
                      </Text>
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
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa"
  },
  header: {
    backgroundColor: "#fff",
    paddingTop: 12,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: "#333",
  },
  chipsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: "#2196F3",
  },
  chipText: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
  },
  chipTextActive: {
    color: "#fff",
    fontWeight: "600",
  },
  difficultyFilter: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  difficultyButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  difficultyButtonActive: {
    backgroundColor: "#E3F2FD",
    borderColor: "#2196F3",
  },
  difficultyButtonText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  difficultyButtonTextActive: {
    color: "#2196F3",
    fontWeight: "600",
  },
  resultsBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#f9f9f9",
  },
  resultsText: {
    fontSize: 13,
    color: "#666",
    fontWeight: "600",
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "#FF4081",
  },
  clearButtonText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "600",
  },
  list: {
    padding: 10,
    paddingBottom: 20,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    overflow: "hidden",
  },
  wishBtn: {
    position: "absolute",
    right: 8,
    top: 8,
    padding: 8,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 24,
    zIndex: 5,
    elevation: 4,
  },
  wishBtnActive: {
    backgroundColor: "rgba(255, 64, 129, 0.15)",
  },
  cover: {
    width: "100%",
    height: 160,
    backgroundColor: "#f0f0f0",
  },
  info: {
    padding: 12,
  },
  textTitle: {
    fontWeight: "700",
    fontSize: 15,
    color: "#1a1a1a",
    marginBottom: 4,
    lineHeight: 20,
  },
  textAuthor: {
    fontSize: 12,
    color: "#666",
    marginBottom: 10,
    fontStyle: "italic",
  },
  metaContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    gap: 6,
  },
  categoryBadge: {
    fontSize: 11,
    color: "#2196F3",
    backgroundColor: "#E3F2FD",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    flex: 1,
    fontWeight: "600",
  },
  difficultyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    minWidth: 55,
    alignItems: "center",
  },
  difficultyBadgeText: {
    fontSize: 10,
    color: "#fff",
    fontWeight: "700",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 18,
    color: "#999",
    fontWeight: "600",
    textAlign: "center",
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 14,
    color: "#bbb",
    textAlign: "center",
  },
});