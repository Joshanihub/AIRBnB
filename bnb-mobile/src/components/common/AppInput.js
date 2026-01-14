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
  const errorId = error ? `${label}-error` : undefined;

  return (
    <View style={{ marginBottom: 20 }}>
      {label && (
        <Text
          style={styles.label}
        >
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
            <Icon color={COLORS.accent} size={20} opacity={0.5} />
          </View>
        )}
        <TextInput
          style={[
            styles.input,
            Icon ? styles.inputWithIcon : null,
            multiline ? styles.textArea : null,
            style
          ]}
          placeholderTextColor={COLORS.silver + '30'}
          selectionColor={COLORS.accent}
          multiline={multiline}
          accessibilityLabel={accessibilityLabel || label}
          accessibilityState={{ invalid: !!error }}
          aria-describedby={errorId}
          {...props}
        />
      </View>
      {error && (
        <View style={styles.errorContainer} accessibilityRole="alert" id={errorId}>
          <View style={styles.errorDot} />
          <Text style={styles.errorText}>
            {error}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    color: COLORS.silver,
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 8,
    opacity: 0.4,
    marginLeft: 4,
  },
  inputWrapper: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(204, 197, 185, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  textAreaWrapper: {
    alignItems: 'flex-start',
  },
  errorBorder: {
    borderColor: '#f87171',
    backgroundColor: 'rgba(248, 113, 113, 0.05)',
  },
  iconContainer: {
    paddingLeft: 18,
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    padding: 18,
    color: COLORS.cream,
    fontSize: 15,
    fontWeight: '500',
  },
  inputWithIcon: {
    paddingLeft: 12,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginLeft: 4,
    gap: 6,
  },
  errorDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#f87171',
  },
  errorText: {
    color: '#f87171',
    fontSize: 11,
    fontWeight: 'bold',
  },
});
