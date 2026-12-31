import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Platform,
  Linking,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppUpdateCheck } from '../hooks/useAppUpdateCheck';

export const AppUpdatePrompt: React.FC = () => {
  const {
    updateAvailable,
    currentVersion,
    latestVersion,
    playStoreUrl,
    appStoreUrl,
    releaseNotes,
    isLoading,
    dismissModal,
  } = useAppUpdateCheck();

  const [isRedirecting, setIsRedirecting] = useState(false);

  const handleUpdatePress = async () => {
    setIsRedirecting(true);
    const storeUrl = Platform.OS === 'ios' ? appStoreUrl : playStoreUrl;

    const webFallbackUrl =
      Platform.OS === 'ios'
        ? appStoreUrl.replace('itms-apps://', 'https://')
        : playStoreUrl.startsWith('market://')
        ? playStoreUrl.replace('market://', 'https://play.google.com/store/apps/')
        : 'https://play.google.com/store/apps/details?id=com.suhail.myapp';

    try {
      const supported = await Linking.canOpenURL(storeUrl);
      if (supported) {
        await Linking.openURL(storeUrl);
      } else {
        await Linking.openURL(webFallbackUrl);
      }
    } catch {
      try {
        await Linking.openURL(webFallbackUrl);
      } catch {
        // ignore
      }
    } finally {
      setTimeout(() => {
        setIsRedirecting(false);
      }, 1500);
    }
  };

  if (isLoading || !updateAvailable) {
    return null;
  }

  return (
    <Modal
      transparent
      visible={updateAvailable}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={dismissModal}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* Top Icon Badge */}
          <View style={styles.iconRing}>
            <Ionicons name="cloud-download" size={34} color="#006945" />
          </View>

          {/* Title */}
          <Text style={styles.title}>تحديث جديد متوفر لتطبيق سُهيل</Text>

          {/* Version Comparison Pill */}
          <View style={styles.versionPill}>
            <Ionicons name="sparkles" size={14} color="#006945" />
            <Text style={styles.versionTag}>
              الإصدار الجديد v{latestVersion} (الحالي v{currentVersion})
            </Text>
          </View>

          {/* Description */}
          <Text style={styles.description}>
            يتوفر إصدار جديد من تطبيق سُهيل Suhail يتضمن تحسينات ومزايا جديدة. يمكنك التحديث الآن من متجر Google Play أو التجاوز حالياً.
          </Text>

          {/* Release Notes */}
          {!!releaseNotes?.ar && (
            <View style={styles.releaseNotesContainer}>
              <View style={styles.releaseNotesHeader}>
                <Ionicons name="list-outline" size={15} color="#006945" />
                <Text style={styles.releaseNotesTitle}>ما الجديد في هذا الإصدار:</Text>
              </View>
              <Text style={styles.releaseNotesText}>{releaseNotes.ar}</Text>
            </View>
          )}

          {/* Action Buttons: Update Now OR Skip for Now */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              onPress={handleUpdatePress}
              disabled={isRedirecting}
              activeOpacity={0.85}
              style={styles.primaryButton}
            >
              {isRedirecting ? (
                <>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text style={styles.primaryButtonText}>جاري فتح متجر Google Play...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="download-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.primaryButtonText}>تحديث الآن</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={dismissModal}
              disabled={isRedirecting}
              activeOpacity={0.75}
              style={styles.skipButton}
            >
              <Text style={styles.skipButtonText}>تجاوز حالياً</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 22,
    backgroundColor: 'rgba(15, 23, 42, 0.62)',
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderColor: '#C9DEFF',
    borderWidth: 1,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#006945',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 10,
  },
  iconRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#E6FFF5',
    borderWidth: 1.5,
    borderColor: '#00FEAD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: '#203044',
    textAlign: 'center',
    marginBottom: 10,
  },
  versionPill: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E6FFF5',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#B8F5DF',
    marginBottom: 14,
  },
  versionTag: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#006945',
  },
  description: {
    fontSize: 14,
    color: '#4D5D73',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 16,
  },
  releaseNotesContainer: {
    width: '100%',
    backgroundColor: '#F4F6FF',
    borderColor: '#C9DEFF',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 18,
  },
  releaseNotesHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  releaseNotesTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#006945',
    textAlign: 'right',
  },
  releaseNotesText: {
    fontSize: 13,
    color: '#203044',
    lineHeight: 20,
    textAlign: 'right',
  },
  buttonContainer: {
    width: '100%',
    gap: 10,
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#006945',
    paddingVertical: 14,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row-reverse',
    gap: 8,
    shadowColor: '#006945',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15.5,
  },
  skipButton: {
    width: '100%',
    backgroundColor: '#F4F6FF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    paddingVertical: 13,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skipButtonText: {
    color: '#4D5D73',
    fontWeight: '700',
    fontSize: 14.5,
  },
});
