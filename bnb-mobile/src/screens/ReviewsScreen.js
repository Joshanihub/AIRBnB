import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
  Image
} from 'react-native';
import {
  ArrowLeft,
  Star,
  User,
  Calendar,
  MessageSquare,
  ThumbsUp,
  Flag,
  CheckCircle2
} from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';
import { reviewsAPI } from '../services/api';import { Colors } from '../constants/colors';


export default function ReviewsScreen({ route, navigation }) {
  const { roomId } = route.params;
  const { token, user } = useAuth();
  const { t } = useTranslation();
  
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  
  const [newReview, setNewReview] = useState({
    rating: 5,
    comment: '',
    cleanliness: 5,
    communication: 5,
    check_in: 5,
    accuracy: 5,
    location: 5,
    value: 5
  });

  const loadReviews = useCallback(async () => {
    try {
      const response = await reviewsAPI.getByRoom(roomId);
      setReviews(response.data || []);
    } catch (error) {
      console.error('Error loading reviews:', error);
      Alert.alert(t('errors.error'), t('errors.failed_load_reviews'));
    } finally {
      setLoading(false);
    }
  }, [roomId, t]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleSubmitReview = async () => {
    if (!token) {
      Alert.alert(t('errors.login_required'), t('errors.please_login_review'));
      navigation.navigate('Login');
      return;
    }

    if (!newReview.comment.trim()) {
      Alert.alert(t('errors.error'), t('errors.write_review_comment'));
      return;
    }

    setSubmitting(true);
    try {
      const reviewData = {
        room_id: roomId,
        ...newReview
      };

      await reviewsAPI.create(reviewData, token);
      Alert.alert(t('success.success'), t('success.review_submitted'));
      setShowReviewForm(false);
      setNewReview({
        rating: 5,
        comment: '',
        cleanliness: 5,
        communication: 5,
        check_in: 5,
        accuracy: 5,
        location: 5,
        value: 5
      });
      loadReviews(); // Refresh reviews
    } catch (error) {
      Alert.alert(t('errors.error'), error.message || t('errors.failed_submit_review'));
    } finally {
      setSubmitting(false);
    }
  };

  const renderRatingStars = (rating, onRatingChange = null) => {
    return (
      <View style={styles.ratingStars}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => onRatingChange && onRatingChange(star)}
            disabled={!onRatingChange}
          >
            <Star
              size={onRatingChange ? 24 : 16}
              color={star <= rating ? COLORS.accent : COLORS.silver}
              fill={star <= rating ? COLORS.accent : 'transparent'}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderReviewForm = () => (
    <View style={styles.reviewForm}>
      <Text style={styles.formTitle}>Write a Review</Text>
      
      <View style={styles.ratingSection}>
        <Text style={styles.ratingLabel}>Overall Rating</Text>
        {renderRatingStars(newReview.rating, (rating) => 
          setNewReview({...newReview, rating})
        )}
      </View>

      <View style={styles.detailedRatings}>
        <Text style={styles.ratingLabel}>Detailed Ratings</Text>
        
        {[
          { key: 'cleanliness', label: 'Cleanliness' },
          { key: 'communication', label: 'Communication' },
          { key: 'check_in', label: 'Check-in' },
          { key: 'accuracy', label: 'Accuracy' },
          { key: 'location', label: 'Location' },
          { key: 'value', label: 'Value' }
        ].map(({ key, label }) => (
          <View key={key} style={styles.detailedRatingRow}>
            <Text style={styles.detailedRatingLabel}>{label}</Text>
            {renderRatingStars(newReview[key], (rating) => 
              setNewReview({...newReview, [key]: rating})
            )}
          </View>
        ))}
      </View>

      <View style={styles.commentSection}>
        <Text style={styles.ratingLabel}>Your Review</Text>
        <TextInput
          style={styles.commentInput}
          placeholder="Share your experience with this property..."
          multiline
          numberOfLines={4}
          value={newReview.comment}
          onChangeText={(text) => setNewReview({...newReview, comment: text})}
          textAlignVertical="top"
        />
      </View>

      <View style={styles.formActions}>
        <TouchableOpacity
          style={[styles.formBtn, styles.cancelBtn]}
          onPress={() => setShowReviewForm(false)}
        >
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.formBtn, styles.submitBtn, submitting && styles.disabledBtn]}
          onPress={handleSubmitReview}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.cream} size="small" />
          ) : (
            <Text style={styles.submitBtnText}>Submit Review</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderReviewItem = (review) => (
    <View key={review.id} style={styles.reviewItem}>
      <View style={styles.reviewHeader}>
        <View style={styles.reviewerInfo}>
          <Image
            source={{ uri: review.user?.avatar_url || `https://ui-avatars.com/api/?name=${review.user?.name}&background=EB5E28&color=fff` }}
            style={styles.reviewerAvatar}
            alt={review.user?.name || 'Reviewer avatar'}
          />
          <View style={styles.reviewerDetails}>
            <Text style={styles.reviewerName}>{review.user?.name || 'Anonymous'}</Text>
            <View style={styles.reviewMeta}>
              {renderRatingStars(review.rating)}
              <Text style={styles.reviewDate}>
                {new Date(review.created_at).toLocaleDateString()}
              </Text>
            </View>
          </View>
        </View>
        
        {review.verified && (
          <View style={styles.verifiedBadge}>
            <CheckCircle2 size={12} color={COLORS.accent} />
            <Text style={styles.verifiedText}>Verified</Text>
          </View>
        )}
      </View>

      <Text style={styles.reviewComment}>{review.comment}</Text>

      {review.detailed_ratings && (
        <View style={styles.detailedRatingsDisplay}>
          {Object.entries(review.detailed_ratings).map(([key, value]) => (
            <View key={key} style={styles.detailedRatingDisplay}>
              <Text style={styles.detailedRatingLabel}>
                {key.replace('_', ' ').charAt(0).toUpperCase() + key.slice(1)}
              </Text>
              {renderRatingStars(value)}
            </View>
          ))}
        </View>
      )}

      <View style={styles.reviewActions}>
        <TouchableOpacity style={styles.reviewAction}>
          <ThumbsUp size={16} color={COLORS.silver} />
          <Text style={styles.actionText}>Helpful ({review.helpful_count || 0})</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.reviewAction}>
          <Flag size={16} color={COLORS.silver} />
          <Text style={styles.actionText}>Report</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={styles.loadingText}>Loading reviews...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft color={COLORS.cream} size={20} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reviews</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {reviews.length > 0 && (
          <View style={styles.summarySection}>
            <Text style={styles.summaryTitle}>Guest Reviews</Text>
            <View style={styles.summaryStats}>
              <View style={styles.averageRating}>
                <Text style={styles.averageScore}>
                  {(() => {
                    const validRatings = reviews.filter(r => r.rating != null && !isNaN(Number(r.rating)));
                    if (validRatings.length === 0) return '0.0';
                    const avg = validRatings.reduce((sum, r) => sum + Number(r.rating), 0) / validRatings.length;
                    return avg.toFixed(1);
                  })()}
                </Text>
                {renderRatingStars(Math.round(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length))}
              </View>
              <Text style={styles.totalReviews}>{reviews.length} reviews</Text>
            </View>
          </View>
        )}

        {!showReviewForm ? (
          <TouchableOpacity
            style={styles.addReviewBtn}
            onPress={() => setShowReviewForm(true)}
          >
            <MessageSquare color={COLORS.cream} size={20} />
            <Text style={styles.addReviewText}>Write a Review</Text>
          </TouchableOpacity>
        ) : (
          renderReviewForm()
        )}

        {reviews.length === 0 && !showReviewForm ? (
          <View style={styles.emptyState}>
            <MessageSquare color={COLORS.silver} size={48} opacity={0.3} />
            <Text style={styles.emptyTitle}>No reviews yet</Text>
            <Text style={styles.emptyDescription}>
              Be the first to share your experience with this property
            </Text>
          </View>
        ) : (
          <View style={styles.reviewsList}>
            {reviews.map(renderReviewItem)}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: COLORS.silver, marginTop: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)'
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  headerTitle: { color: COLORS.cream, fontSize: 20, fontWeight: 'bold', marginLeft: 16 },
  content: { flex: 1, padding: 20 },
  summarySection: {
    backgroundColor: COLORS.glass,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  summaryTitle: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  summaryStats: { alignItems: 'center' },
  averageRating: { alignItems: 'center', marginBottom: 8 },
  averageScore: { color: COLORS.cream, fontSize: 48, fontWeight: 'bold' },
  totalReviews: { color: COLORS.silver, fontSize: 14 },
  addReviewBtn: {
    backgroundColor: COLORS.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 20,
    gap: 8
  },
  addReviewText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  reviewForm: {
    backgroundColor: COLORS.glass,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  formTitle: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
  ratingSection: { marginBottom: 20 },
  ratingLabel: { color: COLORS.cream, fontSize: 14, fontWeight: 'bold', marginBottom: 8 },
  ratingStars: { flexDirection: 'row', gap: 4 },
  detailedRatings: { marginBottom: 20 },
  detailedRatingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  detailedRatingLabel: { color: COLORS.silver, fontSize: 12 },
  commentSection: { marginBottom: 20 },
  commentInput: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 16,
    color: COLORS.cream,
    fontSize: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    height: 100
  },
  formActions: { flexDirection: 'row', gap: 12 },
  formBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center'
  },
  cancelBtn: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)'
  },
  cancelBtnText: { color: COLORS.silver, fontSize: 14, fontWeight: 'bold' },
  submitBtn: { backgroundColor: COLORS.accent },
  disabledBtn: { opacity: 0.6 },
  submitBtnText: { color: COLORS.cream, fontSize: 14, fontWeight: 'bold' },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60
  },
  emptyTitle: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold', marginTop: 16 },
  emptyDescription: { 
    color: COLORS.silver, 
    fontSize: 14, 
    textAlign: 'center', 
    marginTop: 8,
    paddingHorizontal: 40
  },
  reviewsList: { gap: 16 },
  reviewItem: {
    backgroundColor: COLORS.glass,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16
  },
  reviewerInfo: { flexDirection: 'row', flex: 1 },
  reviewerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12
  },
  reviewerDetails: { flex: 1 },
  reviewerName: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  reviewMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4
  },
  reviewDate: { color: COLORS.silver, fontSize: 12 },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4
  },
  verifiedText: { color: Colors.success, fontSize: 10, fontWeight: 'bold' },
  reviewComment: { color: COLORS.cream, fontSize: 14, lineHeight: 20, marginBottom: 16 },
  detailedRatingsDisplay: { marginBottom: 16 },
  detailedRatingDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  reviewActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    paddingTop: 16
  },
  reviewAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  actionText: { color: COLORS.silver, fontSize: 12 }
});
