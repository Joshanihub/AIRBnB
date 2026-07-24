import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform
} from 'react-native';
import {
  CheckCircle2,
  X,
  Zap,
  Crown,
  Building,
  Star,
  ArrowRight,
  Info,
  TrendingUp
} from 'lucide-react-native';
// Use hardcoded colors to prevent theme import errors
const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: Colors.brand,
  dark: '#252422',
  glass: '#403D39',
};
import { useSubscription } from '../hooks/useSubscription';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';import { Colors } from '../constants/colors';


export default function SubscriptionScreen({ navigation }) {
  const { token, user } = useAuth();
  const { t } = useTranslation();
  const { 
    subscription, 
    plans, 
    loading, 
    canAccessFeature, 
    hasReachedLimit, 
    subscribe, 
    cancelSubscription,
    upgradeSubscription,
    downgradeSubscription,
    getAvailableUpgrades,
    getAvailableDowngrades,
    getStatus,
    getCurrentPlan 
  } = useSubscription();

  const [processingPlan, setProcessingPlan] = useState(null);
  const [availableUpgrades, setAvailableUpgrades] = useState([]);
  const [availableDowngrades, setAvailableDowngrades] = useState([]);

  useEffect(() => {
    fetchAvailablePlans();
  }, [subscription, token]);

  const fetchAvailablePlans = async () => {
    if (!token || !subscription) return;

    try {
      const [upgradesRes, downgradesRes] = await Promise.all([
        getAvailableUpgrades(),
        getAvailableDowngrades()
      ]);
      
      setAvailableUpgrades(Array.isArray(upgradesRes) ? upgradesRes : []);
      setAvailableDowngrades(Array.isArray(downgradesRes) ? downgradesRes : []);
    } catch (error) {
      console.error('Failed to fetch available plans:', error);
    }
  };

  const handleSubscribe = async (planId) => {
    if (!token) {
      Alert.alert(t('errors.login_required'), t('errors.please_login_subscribe'));
      navigation.navigate('Login');
      return;
    }

    setProcessingPlan(planId);
    try {
      await subscribe(planId);
      Alert.alert(t('success.success'), t('success.subscription_updated'));
      await fetchAvailablePlans(); // Refresh available plans
    } catch (error) {
      Alert.alert(t('errors.error'), error.message || 'Failed to update subscription');
    } finally {
      setProcessingPlan(null);
    }
  };

  const handleUpgrade = async (planId) => {
    if (!token) {
      Alert.alert('Login Required', 'Please login to upgrade your subscription');
      navigation.navigate('Login');
      return;
    }

    setProcessingPlan(`upgrade-${planId}`);
    try {
      const result = await upgradeSubscription(planId);
      
      if (result.payment_required) {
        Alert.alert(
          'Upgrade Initiated',
          'Please complete the payment to activate your upgraded subscription.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Success', 'Your subscription has been upgraded successfully!');
        await fetchAvailablePlans();
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to upgrade subscription');
    } finally {
      setProcessingPlan(null);
    }
  };

  const handleDowngrade = async (planId) => {
    if (!token) {
      Alert.alert('Login Required', 'Please login to downgrade your subscription');
      navigation.navigate('Login');
      return;
    }

    setProcessingPlan(`downgrade-${planId}`);
    try {
      const result = await downgradeSubscription(planId);
      Alert.alert(
        'Downgrade Scheduled',
        `Your subscription will be downgraded on ${new Date(result.effectiveDate).toLocaleDateString()}. Changes take effect at the next billing cycle.`
      );
      await fetchAvailablePlans();
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to downgrade subscription');
    } finally {
      setProcessingPlan(null);
    }
  };

  const handleCancelSubscription = () => {
    Alert.alert(
      'Cancel Subscription',
      'Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your billing period.',
      [
        { text: 'Keep Subscription', style: 'cancel' },
        {
          text: 'Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelSubscription();
              Alert.alert(t('success.success'), t('success.subscription_cancelled'));
              await fetchAvailablePlans();
            } catch (error) {
              Alert.alert(t('errors.error'), error.message || 'Failed to cancel subscription');
            }
          }
        }
      ]
    );
  };

  const getPlanIcon = (planName) => {
    switch (planName.toLowerCase()) {
      case 'starter':
        return <Star size={24} color={COLORS.silver} />;
      case 'professional':
        return <Zap size={24} color={COLORS.accent} />;
      case 'enterprise':
        return <Crown size={24} color={COLORS.accent} />;
      default:
        return <Star size={24} color={COLORS.silver} />;
    }
  };

  const getPlanColor = (planName) => {
    switch (planName.toLowerCase()) {
      case 'starter':
        return COLORS.silver;
      case 'professional':
        return COLORS.accent;
      case 'enterprise':
        return COLORS.accent;
      default:
        return COLORS.silver;
    }
  };

  const renderPlanCard = (plan) => {
    const isCurrentPlan = subscription?.plan_id === plan.id;
    const isUpgrade = availableUpgrades.some(upgrade => upgrade.id === plan.id);
    const isDowngrade = availableDowngrades.some(downgrade => downgrade.id === plan.id);
    const canDowngrade = isDowngrade && (availableDowngrades.find(d => d.id === plan.id)?.canDowngrade !== false);
    
    let actionText = 'Subscribe';
    let actionHandler = () => handleSubscribe(plan.id);
    let actionStyle = styles.subscribeBtn;
    
    if (isCurrentPlan) {
      actionText = 'Current Plan';
      actionHandler = null;
      actionStyle = styles.currentBtn;
    } else if (isUpgrade) {
      actionText = 'Upgrade';
      actionHandler = () => handleUpgrade(plan.id);
      actionStyle = styles.upgradeBtn;
    } else if (isDowngrade && canDowngrade) {
      actionText = 'Downgrade';
      actionHandler = () => handleDowngrade(plan.id);
      actionStyle = styles.downgradeBtn;
    } else if (isDowngrade && !canDowngrade) {
      actionText = 'Not Available';
      actionHandler = null;
      actionStyle = styles.disabledBtn;
    }
    
    const isProcessing = processingPlan === plan.id || 
                         processingPlan === `upgrade-${plan.id}` || 
                         processingPlan === `downgrade-${plan.id}`;
    
    return (
      <View key={plan.id} style={[
        styles.planCard,
        isCurrentPlan && styles.currentPlanCard,
        isUpgrade && styles.upgradeCard,
        isDowngrade && styles.downgradeCard
      ]}>
        <View style={styles.planHeader}>
          <View style={styles.planIcon}>
            {getPlanIcon(plan.name)}
          </View>
          <View style={styles.planInfo}>
            <Text style={[styles.planName, { color: getPlanColor(plan.name) }]}>
              {plan.name}
            </Text>
            <Text style={styles.planPrice}>
              ${plan.price}/<Text style={styles.planPeriod}>{plan.interval || plan.billing_period || 'month'}</Text>
            </Text>
          </View>
          {isCurrentPlan && (
            <View style={styles.currentBadge}>
              <Text style={styles.currentBadgeText}>Current</Text>
            </View>
          )}
          {isUpgrade && (
            <View style={styles.upgradeBadge}>
              <Text style={styles.upgradeBadgeText}>Upgrade</Text>
            </View>
          )}
          {isDowngrade && (
            <View style={styles.downgradeBadge}>
              <Text style={styles.downgradeBadgeText}>Downgrade</Text>
            </View>
          )}
        </View>

        <Text style={styles.planDescription}>{plan.description}</Text>

        {/* Restriction Message */}
        {isDowngrade && !canDowngrade && (
          <View style={styles.restrictionBox}>
            <Info size={16} color={COLORS.accent} />
            <Text style={styles.restrictionText}>
              {availableDowngrades.find(d => d.id === plan.id)?.restriction || 'Cannot downgrade to this plan'}
            </Text>
          </View>
        )}

        <View style={styles.featuresList}>
          {(Array.isArray(plan.features) ? plan.features : []).map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <CheckCircle2 size={16} color={COLORS.accent} />
              <Text style={styles.featureText}>
                {typeof feature === 'string' ? feature : feature?.feature?.code || feature?.name || 'Feature'}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.limitsList}>
          <Text style={styles.limitsTitle}>Usage Limits:</Text>
          {Object.entries(plan.limits || {}).map(([key, limit]) => (
            <View key={key} style={styles.limitItem}>
              <Text style={styles.limitLabel}>
                {key.replace('_', ' ').toUpperCase()}: {limit === -1 ? 'Unlimited' : limit}
              </Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[
            actionStyle,
            isProcessing && styles.processingBtn
          ]}
          onPress={actionHandler}
          disabled={!actionHandler || isProcessing}
        >
          {isProcessing ? (
            <ActivityIndicator color={COLORS.cream} size="small" />
          ) : (
            <>
              <Text style={[
                styles.subscribeBtnText,
                isCurrentPlan && styles.currentBtnText,
                isUpgrade && styles.upgradeBtnText,
                isDowngrade && styles.downgradeBtnText
              ]}>
                {actionText}
              </Text>
              {!isCurrentPlan && <ArrowRight size={16} color={COLORS.cream} />}
            </>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={styles.loadingText}>Loading subscription plans...</Text>
      </View>
    );
  }

  const currentPlan = getCurrentPlan();
  const status = getStatus();

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Current Subscription Status */}
        {subscription && (
          <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
              <View style={styles.statusIcon}>
                <TrendingUp size={24} color={COLORS.accent} />
              </View>
              <View style={styles.statusInfo}>
                <Text style={styles.statusTitle}>Current Plan: {currentPlan?.name}</Text>
                <Text style={styles.statusSubtitle}>Status: {status}</Text>
              </View>
            </View>
            
            {subscription.end_date && (
              <Text style={styles.renewalDate}>
                Renews on: {new Date(subscription.end_date).toLocaleDateString()}
              </Text>
            )}

            {status === 'active' && (
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={handleCancelSubscription}
              >
                <Text style={styles.cancelBtnText}>Cancel Subscription</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Plans */}
        <Text style={styles.sectionTitle}>Choose Your Plan</Text>
        {plans.map(renderPlanCard)}

        {/* Feature Comparison */}
        <View style={styles.comparisonSection}>
          <Text style={styles.sectionTitle}>Feature Comparison</Text>
          <View style={styles.comparisonTable}>
            <View style={styles.comparisonHeader}>
              <Text style={styles.comparisonFeature}>Feature</Text>
              <Text style={styles.comparisonPlan}>Starter</Text>
              <Text style={styles.comparisonPlan}>Pro</Text>
              <Text style={styles.comparisonPlan}>Enterprise</Text>
            </View>
            
            {[
              { feature: 'Properties Listed', starter: '1', pro: '5', enterprise: 'Unlimited' },
              { feature: 'Monthly Bookings', starter: '10', pro: '100', enterprise: 'Unlimited' },
              { feature: 'Team Members', starter: '1', pro: '5', enterprise: 'Unlimited' },
              { feature: 'Advanced Analytics', starter: '❌', pro: '✅', enterprise: '✅' },
              { feature: 'API Access', starter: '❌', pro: '❌', enterprise: '✅' },
              { feature: 'Priority Support', starter: '❌', pro: '✅', enterprise: '✅' }
            ].map((row, index) => (
              <View key={index} style={styles.comparisonRow}>
                <Text style={styles.comparisonFeatureText}>{row.feature}</Text>
                <Text style={styles.comparisonCell}>{row.starter}</Text>
                <Text style={styles.comparisonCell}>{row.pro}</Text>
                <Text style={styles.comparisonCell}>{row.enterprise}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: COLORS.silver, marginTop: 16 },
  content: { flex: 1, padding: 20 },
  statusCard: {
    backgroundColor: COLORS.glass,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16
  },
  statusIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: 'rgba(235, 94, 40, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16
  },
  statusInfo: { flex: 1 },
  statusTitle: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold' },
  statusSubtitle: { color: COLORS.silver, fontSize: 14, opacity: 0.6 },
  renewalDate: { color: COLORS.silver, fontSize: 12, marginBottom: 16 },
  cancelBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)'
  },
  cancelBtnText: { color: Colors.error, fontSize: 14, fontWeight: 'bold' },
  sectionTitle: { 
    color: COLORS.cream, 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginBottom: 20 
  },
  planCard: {
    backgroundColor: COLORS.glass,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  currentPlanCard: {
    borderColor: COLORS.accent,
    backgroundColor: 'rgba(235, 94, 40, 0.05)'
  },
  upgradeCard: {
    borderColor: Colors.success,
    backgroundColor: 'rgba(34, 197, 94, 0.05)'
  },
  downgradeCard: {
    borderColor: Colors.warning,
    backgroundColor: 'rgba(245, 158, 11, 0.05)'
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16
  },
  planIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16
  },
  planInfo: { flex: 1 },
  planName: { fontSize: 20, fontWeight: 'bold' },
  planPrice: { color: COLORS.cream, fontSize: 24, fontWeight: 'bold', marginTop: 4 },
  planPeriod: { fontSize: 14, opacity: 0.6 },
  currentBadge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12
  },
  currentBadgeText: { color: COLORS.cream, fontSize: 12, fontWeight: 'bold' },
  planDescription: { color: COLORS.silver, fontSize: 14, marginBottom: 20 },
  featuresList: { marginBottom: 20 },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  featureText: { 
    color: COLORS.cream, 
    fontSize: 14, 
    marginLeft: 12,
    flex: 1
  },
  limitsList: { marginBottom: 20 },
  limitsTitle: { 
    color: COLORS.cream, 
    fontSize: 16, 
    fontWeight: 'bold', 
    marginBottom: 12 
  },
  limitItem: { marginBottom: 8 },
  limitLabel: { color: COLORS.silver, fontSize: 12 },
  subscribeBtn: {
    backgroundColor: COLORS.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8
  },
  currentBtn: {
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.accent
  },
  upgradeBtn: {
    backgroundColor: Colors.success
  },
  downgradeBtn: {
    backgroundColor: Colors.warning
  },
  disabledBtn: {
    backgroundColor: 'rgba(107, 114, 128, 0.3)',
    opacity: 0.5
  },
  processingBtn: { opacity: 0.6 },
  subscribeBtnText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  upgradeBtnText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  downgradeBtnText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  currentBtnText: { color: COLORS.accent, fontSize: 16, fontWeight: 'bold' },
  upgradeBadge: {
    backgroundColor: Colors.success,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8
  },
  upgradeBadgeText: { color: COLORS.cream, fontSize: 10, fontWeight: 'bold' },
  downgradeBadge: {
    backgroundColor: Colors.warning,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8
  },
  downgradeBadgeText: { color: COLORS.cream, fontSize: 10, fontWeight: 'bold' },
  restrictionBox: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.2)',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8
  },
  restrictionText: { 
    color: Colors.warning, 
    fontSize: 12, 
    flex: 1,
    lineHeight: 16
  },
  comparisonSection: { marginTop: 32 },
  comparisonTable: {
    backgroundColor: COLORS.glass,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  comparisonHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
    paddingBottom: 12,
    marginBottom: 12
  },
  comparisonFeature: { 
    flex: 2, 
    color: COLORS.cream, 
    fontSize: 14, 
    fontWeight: 'bold' 
  },
  comparisonPlan: { 
    flex: 1, 
    color: COLORS.cream, 
    fontSize: 14, 
    fontWeight: 'bold', 
    textAlign: 'center' 
  },
  comparisonRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.02)'
  },
  comparisonFeatureText: { 
    flex: 2, 
    color: COLORS.silver, 
    fontSize: 12 
  },
  comparisonCell: { 
    flex: 1, 
    color: COLORS.silver, 
    fontSize: 12, 
    textAlign: 'center' 
  }
});
