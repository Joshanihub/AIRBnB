import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
  Share,
  ScrollView
} from 'react-native';
import { Heart, Home, Star, MapPin, Share2, Filter, Grid, List, Search, X, Check } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { API_URL } from '../config/api';
import { useAuth } from '../hooks/useAuth';
import axios from 'axios';

export default function SavedScreen({ navigation }) {
  const { token } = useAuth();
  const [savedItems, setSavedItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [showShareModal, setShowShareModal] = useState(false);

  const categories = [
    { id: 'all', name: 'All Items', count: savedItems.length },
    { id: 'favorite', name: 'Favorites', count: savedItems.filter(i => i.category === 'favorite').length },
    { id: 'wishlist', name: 'Wishlist', count: savedItems.filter(i => i.category === 'wishlist').length },
    { id: 'trip-planning', name: 'Trip Planning', count: savedItems.filter(i => i.category === 'trip-planning').length },
  ];

  useEffect(() => {
    if (token) fetchSaved();
  }, [token]);

  useEffect(() => {
    filterAndSortItems();
  }, [savedItems, searchQuery, selectedCategory, sortBy]);

  const fetchSaved = async () => {
    try {
      const res = await axios.get(`${API_URL}/rooms/saved`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSavedItems(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filterAndSortItems = () => {
    let filtered = [...savedItems];
    
    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }
    
    // Filter by search
    if (searchQuery) {
      filtered = filtered.filter(item => {
        return item.room.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
               item.room.description?.toLowerCase().includes(searchQuery.toLowerCase());
      });
    }
    
    // Sort
    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => new Date(b.saved_at).getTime() - new Date(a.saved_at).getTime());
        break;
      case 'price':
        filtered.sort((a, b) => a.room.price_per_night - b.room.price_per_night);
        break;
      case 'rating':
        filtered.sort((a, b) => (b.room.avgRating || 0) - (a.room.avgRating || 0));
        break;
    }
    
    setFilteredItems(filtered);
  };

  const toggleItemSelection = (itemId) => {
    setSelectedItems(prev => {
      return prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId];
    });
  };

  const removeSelectedItems = async () => {
    Alert.alert(
      'Remove Items',
      `Remove ${selectedItems.length} saved items?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await Promise.all(
                selectedItems.map(itemId => {
                  return axios.delete(`${API_URL}/rooms/${itemId}/save`, {
                    headers: { Authorization: `Bearer ${token}` }
                  });
                })
              );
              setSavedItems(prev => prev.filter(item => !selectedItems.includes(item.room.id)));
              setSelectedItems([]);
            } catch (error) {
              console.error('Error removing items', error);
              Alert.alert('Error', 'Failed to remove items');
            }
          }
        }
      ]
    );
  };

  const shareSelectedItems = async () => {
    try {
      const shareUrl = `${API_URL.replace('/api/v1', '')}/saved?items=${selectedItems.join(',')}`;
      await Share.share({
        title: 'My Saved Stays',
        message: `Check out ${selectedItems.length} amazing places I found on BNB`,
        url: shareUrl,
      });
      setShowShareModal(false);
    } catch (error) {
      console.error('Error sharing', error);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('RoomDetails', { id: item.room.id })}
    >
      <View style={styles.cardHeader}>
        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => toggleItemSelection(item.room.id)}
        >
          <View style={[
            styles.checkboxInner,
            selectedItems.includes(item.room.id) && styles.checkboxSelected
          ]}>
            {selectedItems.includes(item.room.id) && <Check size={16} color="#fff" />}
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.shareBtn}
          onPress={() => {
            setSelectedItems([item.room.id]);
            setShowShareModal(true);
          }}
        >
          <Share2 size={16} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.imageContainer}>
        <Image source={{ uri: item.room.images?.[0]?.image_url }} style={styles.image} />
        <View style={styles.priceTag}>
          <Text style={styles.priceText}>${item.room.price_per_night}</Text>
          <Text style={styles.priceSubtext}>/ night</Text>
        </View>
        {item.room.isGuestFavorite && (
          <View style={styles.favoriteBadge}>
            <Star size={12} color={COLORS.accent} fill={COLORS.accent} />
            <Text style={styles.favoriteText}>Guest Favorite</Text>
          </View>
        )}
      </View>

      <View style={styles.cardContent}>
        <Text style={styles.roomName}>{item.room.name}</Text>
        <View style={styles.location}>
          <MapPin size={14} color={COLORS.textSecondary} />
          <Text style={styles.locationText}>{item.room.address || 'Location available'}</Text>
        </View>
        <Text style={styles.description} numberOfLines={2}>
          {item.room.description || 'Find a place that fits your plans with this unique stay.'}
        </Text>
        
        <View style={styles.amenities}>
          {item.room.capacity && (
            <View style={styles.amenity}>
              <Text style={styles.amenityText}>{item.room.capacity} Guests</Text>
            </View>
          )}
          {item.room.bedrooms && (
            <View style={styles.amenity}>
              <Text style={styles.amenityText}>{item.room.bedrooms} Beds</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={styles.loadingText}>Loading your favorites...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Home size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Saved Stays</Text>
        <View style={styles.itemCount}>
          <Text style={styles.itemCountText}>{savedItems.length} items</Text>
        </View>
      </View>

      {/* Filter Toggle */}
      <View style={styles.filterHeader}>
        <TouchableOpacity
          style={styles.filterBtn}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Filter size={20} color={COLORS.text} />
        </TouchableOpacity>
        
        <View style={styles.viewModeToggle}>
          <TouchableOpacity
            style={[styles.viewModeBtn, viewMode === 'grid' && styles.viewModeBtnActive]}
            onPress={() => setViewMode('grid')}
          >
            <Grid size={16} color={viewMode === 'grid' ? COLORS.background : COLORS.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewModeBtn, viewMode === 'list' && styles.viewModeBtnActive]}
            onPress={() => setViewMode('list')}
          >
            <List size={16} color={viewMode === 'list' ? COLORS.background : COLORS.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filters */}
      {showFilters && (
        <View style={styles.filters}>
          <View style={styles.searchContainer}>
            <Search size={20} color={COLORS.textSecondary} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search saved items..."
              placeholderTextColor={COLORS.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categories}>
            {categories.map(category => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryBtn,
                  selectedCategory === category.id && styles.categoryBtnActive
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Text style={[
                  styles.categoryText,
                  selectedCategory === category.id && styles.categoryTextActive
                ]}>
                  {category.name} ({category.count})
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Bulk Actions */}
          {selectedItems.length > 0 && (
            <View style={styles.bulkActions}>
              <View style={styles.selectedInfo}>
                <Text style={styles.selectedText}>
                  {selectedItems.length} items selected
                </Text>
                <TouchableOpacity onPress={() => setSelectedItems([])}>
                  <X size={20} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>
              <View style={styles.bulkActionButtons}>
                <TouchableOpacity
                  style={styles.bulkBtn}
                  onPress={() => setShowShareModal(true)}
                >
                  <Share2 size={16} color={COLORS.text} />
                  <Text style={styles.bulkBtnText}>Share</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.bulkBtn, styles.bulkBtnDanger]}
                  onPress={removeSelectedItems}
                >
                  <X size={16} color="#fff" />
                  <Text style={[styles.bulkBtnText, { color: '#fff' }]}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}

      {/* Results */}
      {filteredItems.length === 0 ? (
        <View style={styles.emptyState}>
          <Heart size={48} color={COLORS.textSecondary} />
          <Text style={styles.emptyTitle}>
            {savedItems.length === 0 ? 'No saved stays yet' : 'No items match your filters'}
          </Text>
          <Text style={styles.emptyText}>
            {savedItems.length === 0 
              ? 'Tap the heart icon on any property to save it here for later.'
              : 'Try adjusting your filters or search query.'
            }
          </Text>
          {savedItems.length === 0 && (
            <TouchableOpacity
              style={styles.browseBtn}
              onPress={() => navigation.navigate('Explore')}
            >
              <Home size={16} color={COLORS.background} />
              <Text style={styles.browseBtnText}>Start Browsing</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          numColumns={viewMode === 'grid' ? 2 : 1}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={fetchSaved} />
          }
        />
      )}

      {/* Share Modal */}
      <Modal
        visible={showShareModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowShareModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Share Saved Items</Text>
              <TouchableOpacity onPress={() => setShowShareModal(false)}>
                <X size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalText}>
              Share {selectedItems.length} saved places with friends
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnCancel]}
                onPress={() => setShowShareModal(false)}
              >
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnPrimary]}
                onPress={shareSelectedItems}
              >
                <Share2 size={16} color={COLORS.background} />
                <Text style={[styles.modalBtnText, { color: COLORS.background }]}>
                  Share Now
                </Text>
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
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  itemCount: {
    backgroundColor: COLORS.accent + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  itemCountText: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: 'bold',
  },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewModeToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 25,
    padding: 4,
  },
  viewModeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewModeBtnActive: {
    backgroundColor: COLORS.accent,
  },
  filters: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 16,
    paddingVertical: 16,
  },
  categories: {
    marginBottom: 16,
  },
  categoryBtn: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  categoryBtnActive: {
    backgroundColor: COLORS.accent,
  },
  categoryText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: 'bold',
  },
  categoryTextActive: {
    color: COLORS.background,
  },
  bulkActions: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  selectedInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  selectedText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: 'bold',
  },
  bulkActionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  bulkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    flex: 1,
    justifyContent: 'center',
  },
  bulkBtnDanger: {
    backgroundColor: '#ef4444',
  },
  bulkBtnText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: 'bold',
  },
  list: {
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    marginHorizontal: viewMode === 'grid' ? 8 : 0,
    flex: viewMode === 'grid' ? 1 : undefined,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxInner: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'transparent',
  },
  checkboxSelected: {
    backgroundColor: COLORS.accent,
  },
  shareBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    position: 'relative',
    height: 200,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  priceTag: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  priceSubtext: {
    color: '#fff',
    fontSize: 10,
    marginLeft: 4,
  },
  favoriteBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  favoriteText: {
    color: COLORS.accent,
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardContent: {
    padding: 16,
  },
  roomName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginLeft: 4,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amenity: {
    backgroundColor: COLORS.accent + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  amenityText: {
    color: COLORS.accent,
    fontSize: 10,
    fontWeight: 'bold',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  browseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  browseBtnText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  modalText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 24,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    flex: 1,
  },
  modalBtnCancel: {
    backgroundColor: COLORS.background,
  },
  modalBtnPrimary: {
    backgroundColor: COLORS.accent,
  },
  modalBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
  },
});
