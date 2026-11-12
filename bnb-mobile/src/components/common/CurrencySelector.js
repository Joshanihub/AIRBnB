import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList, StyleSheet, SectionList } from 'react-native';
import { ChevronDown, DollarSign, Euro, PoundSterling, CircleDollarSign, Coins } from 'lucide-react-native';
import { useTranslation } from '../hooks/useTranslation';import { Colors } from '../../constants/colors';


// Group currencies by region
const currencyGroups = [
  {
    title: 'North America',
    data: [
      { code: 'USD', name: 'US Dollar', symbol: '$', icon: DollarSign },
      { code: 'CAD', name: 'Canadian Dollar', symbol: '$', icon: DollarSign },
      { code: 'MXN', name: 'Mexican Peso', symbol: '$', icon: DollarSign },
    ]
  },
  {
    title: 'Europe',
    data: [
      { code: 'EUR', name: 'Euro', symbol: '€', icon: Euro },
      { code: 'GBP', name: 'British Pound', symbol: '£', icon: PoundSterling },
      { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', icon: Coins },
      { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', icon: Coins },
      { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', icon: Coins },
      { code: 'DKK', name: 'Danish Krone', symbol: 'kr', icon: Coins },
      { code: 'PLN', name: 'Polish Złoty', symbol: 'zł', icon: Coins },
      { code: 'CZK', name: 'Czech Koruna', symbol: 'Kč', icon: Coins },
      { code: 'HUF', name: 'Hungarian Forint', symbol: 'Ft', icon: Coins },
      { code: 'RON', name: 'Romanian Leu', symbol: 'lei', icon: Coins },
      { code: 'BGN', name: 'Bulgarian Lev', symbol: 'лв.', icon: Coins },
    ]
  },
  {
    title: 'Asia Pacific',
    data: [
      { code: 'JPY', name: 'Japanese Yen', symbol: '¥', icon: CircleDollarSign },
      { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', icon: CircleDollarSign },
      { code: 'AUD', name: 'Australian Dollar', symbol: '$', icon: DollarSign },
      { code: 'NZD', name: 'New Zealand Dollar', symbol: '$', icon: DollarSign },
      { code: 'HKD', name: 'Hong Kong Dollar', symbol: '$', icon: DollarSign },
      { code: 'SGD', name: 'Singapore Dollar', symbol: '$', icon: DollarSign },
      { code: 'KRW', name: 'South Korean Won', symbol: '₩', icon: Coins },
      { code: 'TWD', name: 'New Taiwan Dollar', symbol: '$', icon: DollarSign },
      { code: 'THB', name: 'Thai Baht', symbol: '฿', icon: Coins },
      { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', icon: Coins },
      { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', icon: Coins },
      { code: 'PHP', name: 'Philippine Peso', symbol: '₱', icon: Coins },
      { code: 'VND', name: 'Vietnamese Đồng', symbol: '₫', icon: Coins },
      { code: 'INR', name: 'Indian Rupee', symbol: '₹', icon: Coins },
    ]
  },
  {
    title: 'Middle East & Africa',
    data: [
      { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh', icon: Coins },
      { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', icon: Coins },
      { code: 'SAR', name: 'Saudi Riyal', symbol: 'SR', icon: Coins },
      { code: 'QAR', name: 'Qatari Riyal', symbol: 'ر.ق', icon: Coins },
      { code: 'EGP', name: 'Egyptian Pound', symbol: 'ج.م', icon: Coins },
      { code: 'GHS', name: 'Ghanaian Cedi', symbol: 'GH₵', icon: Coins },
      { code: 'UGX', name: 'Ugandan Shilling', symbol: 'USh', icon: Coins },
      { code: 'ZAR', name: 'South African Rand', symbol: 'R', icon: Coins },
      { code: 'MAD', name: 'Moroccan Dirham', symbol: 'DH', icon: Coins },
    ]
  },
  {
    title: 'South America',
    data: [
      { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', icon: DollarSign },
      { code: 'CLP', name: 'Chilean Peso', symbol: '$', icon: DollarSign },
      { code: 'COP', name: 'Colombian Peso', symbol: '$', icon: DollarSign },
      { code: 'PEN', name: 'Peruvian Sol', symbol: 'S/', icon: Coins },
      { code: 'UYU', name: 'Uruguayan Peso', symbol: '$U', icon: Coins },
      { code: 'CRC', name: 'Costa Rican Colón', symbol: '₡', icon: Coins },
    ]
  },
  {
    title: 'Eastern Europe & Central Asia',
    data: [
      { code: 'RUB', name: 'Russian Ruble', symbol: '₽', icon: Coins },
      { code: 'UAH', name: 'Ukrainian Hryvnia', symbol: '₴', icon: Coins },
      { code: 'KZT', name: 'Kazakhstani Tenge', symbol: '₸', icon: Coins },
      { code: 'TRY', name: 'Turkish Lira', symbol: '₺', icon: Coins },
      { code: 'ILS', name: 'Israeli Shekel', symbol: '₪', icon: Coins },
    ]
  }
];

// Flatten all currencies for search functionality
const allCurrencies = currencyGroups.flatMap(group => group.data);

const CurrencySelector = ({ style, variant = 'default' }) => {
  const { currency, changeCurrency, t } = useTranslation();
  const [modalVisible, setModalVisible] = useState(false);

  const currentCurrency = allCurrencies.find(c => c.code === currency);

  const handleCurrencySelect = (newCurrency) => {
    changeCurrency(newCurrency);
    setModalVisible(false);
  };

  const renderCurrencyItem = ({ item }) => {
    const Icon = item.icon;
    return (
      <TouchableOpacity
        style={[
          styles.currencyItem,
          currency === item.code && styles.selectedCurrencyItem
        ]}
        onPress={() => handleCurrencySelect(item.code)}
      >
        <View style={styles.currencyIcon}>
          <Icon size={20} color={currency === item.code ? Colors.info : Colors.gray700} />
        </View>
        <View style={styles.currencyInfo}>
          <Text style={[
            styles.currencyName,
            currency === item.code && styles.selectedCurrencyName
          ]}>
            {item.name}
          </Text>
          <Text style={styles.currencyCode}>
            {item.symbol} {item.code}
          </Text>
        </View>
        {currency === item.code && (
          <View style={styles.selectedIndicator} />
        )}
      </TouchableOpacity>
    );
  };

  const renderSectionHeader = ({ section: { title } }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        style={styles.selectorButton}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.currencySymbol}>
          {currentCurrency?.symbol || '$'}
        </Text>
        <Text style={styles.currencyCode}>
          {currentCurrency?.code || 'USD'}
        </Text>
        <ChevronDown size={16} color={Colors.gray700} style={styles.dropdownIcon} />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {t('profile.currency') || 'Select Currency'}
              </Text>
            </View>
            <SectionList
              sections={currencyGroups}
              renderItem={renderCurrencyItem}
              renderSectionHeader={renderSectionHeader}
              keyExtractor={(item) => item.code}
              style={styles.currencyList}
              showsVerticalScrollIndicator={false}
              stickySectionHeadersEnabled={false}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    minWidth: 120,
  },
  selectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gray50,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  currencySymbol: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray900,
    marginRight: 4,
  },
  currencyCode: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.gray700,
    marginRight: 8,
  },
  dropdownIcon: {
    marginLeft: 'auto',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: '90%',
    maxHeight: '80%',
    overflow: 'hidden',
  },
  modalHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray900,
    textAlign: 'center',
  },
  currencyList: {
    flex: 1,
  },
  currencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  selectedCurrencyItem: {
    backgroundColor: '#f0f8ff',
  },
  currencyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.gray50,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  currencyInfo: {
    flex: 1,
  },
  currencyName: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.gray900,
    marginBottom: 2,
  },
  selectedCurrencyName: {
    color: Colors.info,
    fontWeight: '600',
  },
  currencyCode: {
    fontSize: 14,
    color: Colors.gray700,
  },
  selectedIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.info,
  },
  sectionHeader: {
    backgroundColor: Colors.gray50,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray700,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

export default CurrencySelector;
