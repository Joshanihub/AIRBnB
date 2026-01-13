import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { COLORS } from '../../theme/colors';

export const AppInput = ({ 
  label, 
  error, 
  icon: Icon, 
  multiline, 
  style, 
  accessibilityLabel,
  ...props 
}) => {
  return (
    <View style={styles.container}>
      {label && (
        <Text style={styles.label} accessibilityRole="header">
          {label}
        </Text>
      )}
      <View style={[
        styles.inputWrapper, 
        error ? styles.errorBorder : null,
        multiline ? styles.textAreaWrapper : null
      ]}>
        {Icon && (
          <View style={styles.iconContainer}>
            <Icon color={error ? '#f87171' : COLORS.accent + '80'} size={20} />
          </View>
        )}
        <TextInput
          style={[
            styles.input,
            Icon ? styles.inputWithIcon : null,
            multiline ? styles.textArea : null,
            style
          ]}
          placeholderTextColor={COLORS.silver + '40'}
          selectionColor={COLORS.accent}
          multiline={multiline}
          accessibilityLabel={accessibilityLabel || label}
          accessibilityState={{ invalid: !!error }}
          {...props}
        />
      </View>
      {error && (
        <Text style={styles.errorText} accessibilityRole="alert">
          {error}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 20,
  },
  label: {
    color: COLORS.silver,
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 10,
    opacity: 0.4,
    marginLeft: 4,
  },
  inputWrapper: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  textAreaWrapper: {
    alignItems: 'flex-start',
  },
  errorBorder: {
    borderColor: '#f87171',
  },
  iconContainer: {
    paddingLeft: 16,
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    padding: 18,
    color: COLORS.cream,
    fontSize: 16,
    fontFamily: 'System', // Matches project theme
  },
  inputWithIcon: {
    paddingLeft: 12,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  errorText: {
    color: '#f87171',
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 6,
    marginLeft: 8,
  },
});
