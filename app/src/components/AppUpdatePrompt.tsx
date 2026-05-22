import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Platform,
  Linking,
  ActivityIndicator,
  I18nManager,
  StyleSheet,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAppUpdateCheck } from '../hooks/useAppUpdateCheck';

export const AppUpdatePrompt: React.FC = () => {
  const {
    updateAvailable,
    isRequired,
    latestVersion,
    playStoreUrl,
    appStoreUrl,
    releaseNotes,
    isLoading,
    dismissModal,
  } = useAppUpdateCheck();

  const [isRedirecting, setIsRedirecting] = useState(false);

  // Strictly Arabic Content
  const content = {
    title: 'تحديث جديد متوفر!',
    subTitle: `الإصدار الجديد ${latestVersion} متوفر الآن.`,
    requiredDesc: 'هذا التحديث إلزامي لمواصلة استخدام التطبيق بأمان وضمان عمل جميع الخدمات.',
    optionalDesc: 'يرجى تحديث التطبيق للاستمتاع بأحدث الميزات وتحسينات الأداء العامة.',
    updateBtn: 'تحديث الآن',
    skipBtn: 'تخطي',
    loading: 'جاري الانتقال لمتجر التطبيقات...',
  };

  const handleUpdatePress = async () => {
    setIsRedirecting(true);
    const storeUrl = Platform.OS === 'ios' ? appStoreUrl : playStoreUrl;
    
    // Web Fallbacks
    const webFallbackUrl = Platform.OS === 'ios'
      ? appStoreUrl.replace('itms-apps://', 'https://')
      : playStoreUrl.replace('market://', 'https://play.google.com/store/apps/');

    try {
      const supported = await Linking.canOpenURL(storeUrl);
      if (supported) {
        await Linking.openURL(storeUrl);
      } else {
        await Linking.openURL(webFallbackUrl);
      }
    } catch (error) {
      console.error('❌ Failed to open app store link:', error);
      // Failover to web fallback
      try {
        await Linking.openURL(webFallbackUrl);
      } catch (fallbackError) {
        console.error('❌ Failed to open web fallback URL:', fallbackError);
      }
    } finally {
      // Small timeout to allow user to return smoothly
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
      onRequestClose={() => {
        if (!isRequired) dismissModal();
      }}
    >
      <View style={styles.overlay}>
        {/* Modal Card */}
        <View style={styles.card}>
          
          {/* Header Accent Ring */}
          <View style={styles.iconRing}>
            <Feather 
              name={isRequired ? "alert-circle" : "download-cloud"} 
              size={32} 
              color="#00D285" // Brand primary accent (Abu Yemen emerald)
            />
          </View>

          {/* Title */}
          <Text style={styles.title}>
            {content.title}
          </Text>

          {/* Subtitle / Version */}
          <Text style={styles.versionTag}>
            {content.subTitle}
          </Text>

          {/* Description */}
          <Text style={styles.description}>
            {isRequired ? content.requiredDesc : content.optionalDesc}
          </Text>

          {/* Custom Release Notes (Arabic Only) */}
          {releaseNotes && (
            <View style={styles.releaseNotesContainer}>
              <Text style={[styles.releaseNotesTitle, { textAlign: 'right' }]}>
                ما الجديد في هذا التحديث:
              </Text>
              <Text style={[styles.releaseNotesText, { textAlign: 'right' }]}>
                {releaseNotes.ar || String(releaseNotes)}
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              onPress={handleUpdatePress}
              disabled={isRedirecting}
              activeOpacity={0.8}
              style={styles.primaryButton}
            >
              {isRedirecting ? (
                <>
                  <ActivityIndicator color="#09090b" size="small" style={{ marginRight: 8 }} />
                  <Text style={styles.primaryButtonText}>
                    {content.loading}
                  </Text>
                </>
              ) : (
                <>
                  <Feather name="refresh-cw" size={18} color="#09090b" style={{ marginRight: 8 }} />
                  <Text style={styles.primaryButtonText}>
                    {content.updateBtn}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {/* Optional Update Skip Button */}
            {!isRequired && (
              <TouchableOpacity
                onPress={dismissModal}
                disabled={isRedirecting}
                activeOpacity={0.7}
                style={styles.skipButton}
              >
                <Text style={styles.skipButtonText}>
                  {content.skipBtn}
                </Text>
              </TouchableOpacity>
            )}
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
    paddingHorizontal: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.75)', // Semi-transparent overlay backdrop
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#171717', // Neutral-900 shadcn/ui background
    borderColor: '#262626', // Neutral-800 border
    borderWidth: 1,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
  iconRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0, 210, 133, 0.1)', // Emerald/Primary tint
    borderWidth: 1,
    borderColor: 'rgba(0, 210, 133, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 8,
  },
  versionTag: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10b981', // emerald-400
    backgroundColor: 'rgba(16, 185, 129, 0.1)', // emerald-500/10
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
    marginBottom: 16,
  },
  description: {
    fontSize: 14,
    color: '#a3a3a3', // neutral-400
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  releaseNotesContainer: {
    width: '100%',
    backgroundColor: '#0a0a0a', // neutral-955
    borderColor: '#262626', // neutral-800
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  releaseNotesTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#737373', // neutral-500
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  releaseNotesText: {
    fontSize: 12,
    color: '#d4d4d4', // neutral-300
    lineHeight: 18,
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#00D285', // Abu Yemen primary emerald green
    paddingVertical: 14,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    shadowColor: '#00D285',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#09090b', // neutral-950 high contrast dark
    fontWeight: 'bold',
    fontSize: 16,
  },
  skipButton: {
    width: '100%',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#262626', // neutral-800
    paddingVertical: 14,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skipButtonText: {
    color: '#a3a3a3', // neutral-400
    fontWeight: '600',
    fontSize: 16,
  },
});
