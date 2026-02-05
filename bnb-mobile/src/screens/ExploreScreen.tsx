import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  FlatList,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Search, Filter, MapPin, Calendar, Users, Star, Heart, Shield, Award } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import api from '../services/api';

interface ServiceCategory {
  id: number;
  name: string;
  icon: string;
  is_active: boolean;
}

interface Service {
  id: number;
  title: string;
  description: string;
  base_price: number;
  currency: string;
  avg_rating?: number;
  review_count?: number;
  provider: {
    name: string;
    profile_picture_url?: string;
    provider_rating?: number;
  };
  category: {
    name: string;
    icon: string;
  };
  images: Array<{
    image_url: string;
    is_primary: boolean;
  }>;
  duration_minutes?: number;
  is_mobile_service: boolean;
  service_area?: string;
  auto_confirm: boolean;
  booking_count?: number;
}

const ExploreScreen = () => {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState<'stays' | 'services' | 'experiences'>('stays');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [featuredItems, setFeaturedItems] = useState<Service[]>([]);
  const [popularStays, setPopularStays] = useState<Service[]>([]);
  const [popularExperiences, setPopularExperiences] = useState<Service[]>([]);
  const [featuredStays, setFeaturedStays] = useState<Service[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchCategories();
    fetchFeaturedItems();
    if (activeTab === 'stays') {
      fetchPopularStays();
      fetchFeaturedStays();
    } else if (activeTab === 'experiences') {
      fetchPopularExperiences();
    }
  }, [activeTab]);

  const fetchCategories = async () => {
    try {
      const endpoint = activeTab === 'services' ? '/search/categories' : '/rooms/amenities';
      const response = await api.get(endpoint);
      setCategories(response.data || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchFeaturedItems = async () => {
    setLoading(true);
    try {
      const endpoint = activeTab === 'services' 
        ? '/ranking/featured?type=experience&limit=6' 
        : activeTab === 'experiences'
        ? '/ranking/featured?type=experience&limit=6'
        : '/ranking/featured?type=stay&limit=6';
      const response = await api.get(endpoint);
      
      const items = response.data.items?.map((item: any) => ({
        ...item,
        type: activeTab === 'services' ? 'service' : 'stay',
        price: activeTab === 'services' ? item.base_price : item.price_per_night,
        rating: activeTab === 'services' ? item.avg_rating : item.avg_rating,
        image_url: activeTab === 'services' 
          ? item.images?.[0]?.image_url 
          : item.RoomImage?.[0]?.image_url || item.images?.[0]?.image_url
      })) || [];
      
      setFeaturedItems(items);
    } catch (error) {
      console.error('Failed to fetch featured items:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPopularStays = async () => {
    try {
      const response = await api.get('/ranking/popular?type=stay&limit=8&sort=popularity');
      const items = response.data.items?.map((item: any) => ({
        ...item,
        type: 'stay',
        price: item.price_per_night,
        rating: item.avg_rating,
        image_url: item.RoomImage?.[0]?.image_url || item.images?.[0]?.image_url
      })) || [];
      
      setPopularStays(items);
    } catch (error) {
      console.error('Failed to fetch popular stays:', error);
    }
  };

  const fetchPopularExperiences = async () => {
    try {
      const response = await api.get('/ranking/popular?type=experience&limit=8&sort=popularity');
      const items = response.data.items?.map((item: any) => ({
        ...item,
        type: 'service',
        price: item.base_price,
        rating: item.avg_rating,
        image_url: item.images?.[0]?.image_url
      })) || [];
      
      setPopularExperiences(items);
    } catch (error) {
      console.error('Failed to fetch popular experiences:', error);
    }
  };

  const fetchFeaturedStays = async () => {
    try {
      const response = await api.get('/ranking/featured?type=stay&limit=6&min_rating=4.5&sort=rating');
      const items = response.data.items?.map((item: any) => ({
        ...item,
        type: 'stay',
        price: item.price_per_night,
        rating: item.avg_rating,
        image_url: item.RoomImage?.[0]?.image_url || item.images?.[0]?.image_url
      })) || [];
      
      setFeaturedStays(items);
    } catch (error) {
      console.error('Failed to fetch featured stays:', error);
    }
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.append('location', searchQuery);
    if (selectedCategory) params.append(activeTab === 'services' ? 'service_categories' : 'amenities', selectedCategory);
    
    const route = activeTab === 'services' ? 'ServicesList' : activeTab === 'experiences' ? 'ExperiencesList' : 'RoomsList';
    navigation.navigate(route as never, { 
      searchParams: params.toString(),
      filters: {
        location: searchQuery,
        [activeTab === 'services' ? 'service_categories' : 'amenities']: selectedCategory ? [selectedCategory] : []
      }
    });
  };

  const popularCategories = [
    { name: 'Cleaning', icon: '🧹', color: '#3B82F6' },
    { name: 'Private Chef', icon: '👨‍🍳', color: '#F97316' },
    { name: 'Tour Guide', icon: '🗺', color: '#10B981' },
    { name: 'Airport Pickup', icon: '🚗', color: '#8B5CF6' },
    { name: 'Babysitting', icon: '👶', color: '#EC4899' },
    { name: 'Personal Training', icon: '💪', color: '#EF4444' }
  ];

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD'
    }).format(price);
  };

  const renderServiceItem = ({ item }: { item: Service }) => (
    <TouchableOpacity
      style={styles.itemCard}
      onPress={() => navigation.navigate('ServiceDetail', { serviceId: item.id })}
      activeOpacity={0.8}
    >
      <View style={styles.itemImageContainer}>
        <Image
          source={{ uri: item.image_url || 'https://via.placeholder.com/300x200' }}
          style={styles.itemImage}
          resizeMode="cover"
        />
        <View style={styles.imageOverlay}>
          {/* Trust Badges */}
          <View style={styles.badgesContainer}>
            {item.avg_rating && item.avg_rating >= 4.5 && (
              <View style={[styles.badge, styles.topRatedBadge]}>
                <Award size={12} color="#FFFFFF" />
                <Text style={styles.badgeText}>Top Rated</Text>
              </View>
            )}
            {activeTab === 'services' && (
              <View style={[styles.badge, styles.verifiedBadge]}>
                <Shield size={12} color="#FFFFFF" />
                <Text style={styles.badgeText}>Verified</Text>
              </View>
            )}
          </View>

          {/* Price */}
          <View style={styles.priceContainer}>
            <Text style={styles.priceText}>
              From {formatPrice(item.price, item.currency)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.itemContent}>
        <View style={styles.itemHeader}>
          <View style={styles.flex1}>
            <Text style={styles.itemTitle} numberOfLines={2}>
              {item.title}
            </Text>
            <View style={styles.itemMeta}>
              {item.provider && (
                <View style={styles.providerInfo}>
                  <Users size={12} color="#9CA3AF" />
                  <Text style={styles.providerText}>{item.provider.name}</Text>
                </View>
              )}
              {item.service_area && (
                <View style={styles.locationInfo}>
                  <MapPin size={12} color="#9CA3AF" />
                  <Text style={styles.locationText}>{item.service_area}</Text>
                </View>
              )}
            </View>
          </View>
          <TouchableOpacity style={styles.heartButton}>
            <Heart size={16} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Rating */}
        {item.avg_rating && (
          <View style={styles.ratingContainer}>
            <View style={styles.starsContainer}>
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  color={i < Math.floor(item.avg_rating!) ? '#F59E0B' : '#D1D5DB'}
                  fill={i < Math.floor(item.avg_rating!) ? '#F59E0B' : 'none'}
                />
              ))}
            </View>
            <Text style={styles.ratingText}>
              {item.avg_rating.toFixed(1)}
            </Text>
          </View>
        )}

        {/* Category */}
        <View style={styles.categoryContainer}>
          <Text style={styles.categoryText}>
            {item.category.name}
          </Text>
          {item.is_mobile_service && (
            <Text style={styles.mobileTag}>Mobile</Text>
          )}
        </View>

        {/* Description */}
        <Text style={styles.itemDescription} numberOfLines={2}>
          {item.description}
        </Text>

        {/* Bookings count */}
        <View style={styles.bookingsInfo}>
          <Users size={12} color="#9CA3AF" />
          <Text style={styles.bookingsText}>
            {item.booking_count || 0} bookings
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Image
          source={{ uri: 'https://images.unsplash.com/photo-1566011140675-3ca5d6b4b5f0' }}
          style={styles.headerImage}
          resizeMode="cover"
        />
        <View style={styles.headerOverlay}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>
              Discover Amazing {activeTab === 'stays' ? 'Places to Stay' : 'Services'}
            </Text>
            <Text style={styles.headerSubtitle}>
              {activeTab === 'stays' 
                ? 'Find your perfect home away from home with trusted hosts worldwide'
                : 'Connect with verified professionals for exceptional services and experiences'
              }
            </Text>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <MapPin size={20} color="#9CA3AF" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder={activeTab === 'stays' ? 'Where to?' : 'What service do you need?'}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor="#9CA3AF"
                onSubmitEditing={handleSearch}
              />
              <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
                <Search size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'stays' && styles.activeTab
          ]}
          onPress={() => setActiveTab('stays')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'stays' && styles.activeTabText
          ]}>
            Stays
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'services' && styles.activeTab
          ]}
          onPress={() => setActiveTab('services')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'services' && styles.activeTabText
          ]}>
            Services
          </Text>
        </TouchableOpacity>
      </View>

      {/* Categories */}
      <View style={styles.categoriesSection}>
        <Text style={styles.sectionTitle}>
          {activeTab === 'stays' ? 'Popular Amenities' : 'Popular Services'}
        </Text>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.categoriesContainer}>
            {(activeTab === 'services' ? popularCategories : categories.slice(0, 6)).map((category, index) => (
              <TouchableOpacity
                key={activeTab === 'services' ? category.name : category.name}
                style={[
                  styles.categoryCard,
                  selectedCategory === (activeTab === 'services' ? category.name : category.name) && styles.selectedCategory
                ]}
                onPress={() => setSelectedCategory(activeTab === 'services' ? category.name : category.name)}
              >
                <Text style={styles.categoryIcon}>
                  {activeTab === 'services' ? category.icon : '🏠'}
                </Text>
                <Text style={styles.categoryName}>
                  {activeTab === 'services' ? category.name : category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        <TouchableOpacity 
          style={styles.viewAllButton}
          onPress={() => navigation.navigate(activeTab === 'services' ? 'ServicesList' : 'RoomsList')}
        >
          <Text style={styles.viewAllButtonText}>View All Categories</Text>
        </TouchableOpacity>
      </View>

      {/* Featured Items */}
      <View style={styles.featuredSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Featured {activeTab === 'stays' ? 'Properties' : 'Services'}
          </Text>
          <TouchableOpacity 
            style={styles.viewAllButton}
            onPress={() => navigation.navigate(activeTab === 'services' ? 'ServicesList' : 'RoomsList')}
          >
            <Text style={styles.viewAllButtonText}>View All</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            {[...Array(6)].map((_, index) => (
              <View key={index} style={styles.loadingCard}>
                <View style={styles.loadingImage} />
                <View style={styles.loadingContent}>
                  <View style={styles.loadingLine} />
                  <View style={[styles.loadingLine, { width: '60%' }]} />
                  <View style={[styles.loadingLine, { width: '40%' }]} />
                </View>
              </View>
            ))}
          </View>
        ) : (
          <FlatList
            data={featuredItems}
            renderItem={renderServiceItem}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            contentContainerStyle={styles.featuredList}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      {/* Trust & Safety */}
      <View style={styles.trustSection}>
        <Text style={styles.sectionTitle}>Why Choose Our Explore?</Text>
        <Text style={styles.sectionSubtitle}>
          {activeTab === 'stays' 
            ? 'Book with confidence knowing every property is verified and every host is vetted'
            : 'Connect with trusted professionals who are background-checked and verified'
          }
        </Text>

        <View style={styles.trustCards}>
          <View style={styles.trustCard}>
            <View style={[styles.trustIcon, { backgroundColor: '#F59E0B20' }]}>
              <Shield size={24} color="#F59E0B" />
            </View>
            <Text style={styles.trustTitle}>Verified & Safe</Text>
            <Text style={styles.trustDescription}>
              {activeTab === 'stays' 
                ? 'All properties and hosts are verified through our comprehensive screening process'
                : 'Every service provider is background-checked and professionally verified'
              }
            </Text>
          </View>

          <View style={styles.trustCard}>
            <View style={[styles.trustIcon, { backgroundColor: '#F59E0B20' }]}>
              <Star size={24} color="#F59E0B" />
            </View>
            <Text style={styles.trustTitle}>Rated & Reviewed</Text>
            <Text style={styles.trustDescription}>
              Real reviews from real {activeTab === 'stays' ? 'guests' : 'customers'} to help you make informed decisions
            </Text>
          </View>

          <View style={styles.trustCard}>
            <View style={[styles.trustIcon, { backgroundColor: '#F59E0B20' }]}>
              <Text style={styles.trustIconText}>$</Text>
            </View>
            <Text style={styles.trustTitle}>Fair Pricing</Text>
            <Text style={styles.trustDescription}>
              Transparent pricing with no hidden fees. {activeTab === 'stays' ? 'Best price guaranteed' : 'Competitive rates from quality providers'}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
  },
  header: {
    height: 300,
    position: 'relative',
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(26, 26, 26, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: 'center',
    maxWidth: 400,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 10,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 22,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    width: '100%',
    maxWidth: 400,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
  },
  searchButton: {
    backgroundColor: '#F59E0B',
    borderRadius: 8,
    padding: 10,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#262626',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#F59E0B',
  },
  tabText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  activeTabText: {
    color: '#F59E0B',
  },
  categoriesSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    lineHeight: 22,
    marginBottom: 20,
  },
  categoriesContainer: {
    flexDirection: 'row',
  },
  categoryCard: {
    alignItems: 'center',
    marginRight: 15,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  selectedCategory: {
    borderColor: '#F59E0B',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
  },
  categoryIcon: {
    fontSize: 24,
    marginBottom: 5,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  viewAllButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  viewAllButtonText: {
    color: '#F59E0B',
    fontSize: 14,
    fontWeight: 'bold',
  },
  featuredSection: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  featuredList: {
    gap: 15,
  },
  loadingContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  loadingCard: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    overflow: 'hidden',
  },
  loadingImage: {
    height: 150,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  loadingContent: {
    padding: 15,
    gap: 8,
  },
  loadingLine: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
  },
  itemCard: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 15,
  },
  itemImageContainer: {
    height: 150,
    position: 'relative',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(26, 26, 26, 0.6)',
  },
  badgesContainer: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    gap: 5,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#F59E0B',
    borderRadius: 12,
  },
  topRatedBadge: {
    backgroundColor: '#F59E0B',
  },
  verifiedBadge: {
    backgroundColor: '#10B981',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  priceContainer: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  priceText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  itemContent: {
    padding: 15,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  flex1: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
    lineHeight: 20,
  },
  itemMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 8,
  },
  providerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  providerText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  heartButton: {
    padding: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  starsContainer: {
    flexDirection: 'row',
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 12,
    color: '#FFFFFF',
  },
  mobileTag: {
    fontSize: 10,
    color: '#3B82F6',
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 6,
  },
  itemDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    lineHeight: 18,
    marginBottom: 8,
  },
  bookingsInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bookingsText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  trustSection: {
    padding: 20,
    marginTop: 20,
  },
  trustCards: {
    gap: 15,
  },
  trustCard: {
    alignItems: 'center',
    flex: 1,
  },
  trustIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  trustIconText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F59E0B',
  },
  trustTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  trustDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default ExploreScreen;
