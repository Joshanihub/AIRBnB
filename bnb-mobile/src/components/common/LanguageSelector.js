import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList, StyleSheet } from 'react-native';
import { ChevronDown, Globe } from 'lucide-react-native';
import { useTranslation } from '../hooks/useTranslation';import { Colors } from '../../constants/colors';


const languageOptions = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
];

const LanguageSelector = ({ style, variant = 'default' }) => {
  const { lang, changeLanguage, t } = useTranslation();
  const [modalVisible, setModalVisible] = useState(false);

  const currentLanguage = languageOptions.find(l => l.code === lang);

  const handleLanguageSelect = (newLang) => {
    changeLanguage(newLang);
    setModalVisible(false);
  };

  const renderLanguageItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.languageItem,
        lang === item.code && styles.selectedLanguageItem
      ]}
      onPress={() => handleLanguageSelect(item.code)}
    >
      <View style={styles.languageIcon}>
        <Globe size={20} color={lang === item.code ? Colors.info : Colors.gray700} />
      </View>
      <View style={styles.languageInfo}>
        <Text style={[
          styles.languageName,
          lang === item.code && styles.selectedLanguageName
        ]}>
          {item.nativeName}
        </Text>
        <Text style={styles.languageCode}>
          {item.name}
        </Text>
      </View>
      {lang === item.code && (
        <View style={styles.selectedIndicator} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        style={styles.selectorButton}
        onPress={() => setModalVisible(true)}
      >
        <Globe size={16} color={Colors.gray700} style={styles.globeIcon} />
        <Text style={styles.languageCode}>
          {currentLanguage?.nativeName || 'English'}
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
                {t('profile.language') || 'Select Language'}
              </Text>
            </View>
            <FlatList
              data={languageOptions}
              renderItem={renderLanguageItem}
              keyExtractor={(item) => item.code}
              style={styles.languageList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    minWidth: 140,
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
  globeIcon: {
    marginRight: 8,
  },
  languageCode: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.gray900,
    marginRight: 8,
    flex: 1,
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
  languageList: {
    flex: 1,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  selectedLanguageItem: {
    backgroundColor: '#f0f8ff',
  },
  languageIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.gray50,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  languageInfo: {
    flex: 1,
  },
  languageName: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.gray900,
    marginBottom: 2,
  },
  selectedLanguageName: {
    color: Colors.info,
    fontWeight: '600',
  },
  languageCode: {
    fontSize: 14,
    color: Colors.gray700,
  },
  selectedIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.info,
  },
});

export default LanguageSelector;
