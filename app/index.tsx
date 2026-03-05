import { useRef, useState } from 'react';

import * as MediaLibrary from 'expo-media-library';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PermissionScreen } from '../components/PermissionScreen';
import { MediaCard, MediaCardRef } from '../components/PhotoCard';
import { useManageMediaPermission } from '../hooks/useManageMediaPermission';
import { useMediaLibrary } from '../hooks/usePhotoLibrary';
import { styles } from './index.styles';

const SIZE_FILTERS = [
  { label: 'All', value: 0 },
  { label: '>1 MB', value: 1_000_000 },
  { label: '>5 MB', value: 5_000_000 },
  { label: '>10 MB', value: 10_000_000 },
] as const;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [minSizeBytes, setMinSizeBytes] = useState(0);
  const [permission, requestPermission] = MediaLibrary.usePermissions({
    granularPermissions: ['photo', 'video'],
  });
  const { hasManageMedia, requestManageMedia } = useManageMediaPermission();
  const { status, currentPhoto, index, stats, handleDelete, handleKeep } =
    useMediaLibrary(!!permission?.granted, minSizeBytes);
  const cardRef = useRef<MediaCardRef>(null);

  if (!permission) return <View style={styles.center} />;

  if (!permission.granted) {
    return (
      <PermissionScreen
        message="Photo access is required to use this app."
        buttonLabel="Grant Permission"
        onPress={requestPermission}
        topInset={insets.top}
      />
    );
  }

  if (!hasManageMedia) {
    return (
      <PermissionScreen
        message="Allow this app to manage media so photos are deleted instantly without confirmation prompts."
        buttonLabel="Enable Auto-Delete"
        onPress={requestManageMedia}
        topInset={insets.top}
      />
    );
  }

  if (status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={styles.loadingText}>Loading photos...</Text>
      </View>
    );
  }

  if (status === 'done') {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.doneTitle}>All done!</Text>
        <Text style={styles.doneText}>
          {stats.deleted} deleted · {stats.kept} kept
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.statText}>🗑 {stats.deleted}</Text>
        <Text style={styles.appTitle}>Swap to Delete</Text>
        <Text style={[styles.statText, styles.statTextRight]}>
          ✓ {stats.kept}
        </Text>
      </View>

      <View style={styles.filterRow}>
        {SIZE_FILTERS.map(f => (
          <TouchableOpacity
            key={f.value}
            style={[styles.chip, minSizeBytes === f.value && styles.chipActive]}
            onPress={() => setMinSizeBytes(f.value)}
          >
            <Text
              style={[
                styles.chipText,
                minSizeBytes === f.value && styles.chipTextActive,
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.cardContainer}>
        {currentPhoto && (
          <MediaCard
            key={currentPhoto.id}
            ref={cardRef}
            photo={currentPhoto}
            index={index}
            onSwipeLeft={handleDelete}
            onSwipeRight={handleKeep}
          />
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.deleteBtn]}
          onPress={() => cardRef.current?.swipe('left')}
        >
          <Text style={styles.actionIcon}>✕</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.keepBtn]}
          onPress={() => cardRef.current?.swipe('right')}
        >
          <Text style={styles.actionIcon}>✓</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
