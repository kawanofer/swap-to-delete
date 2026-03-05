import { forwardRef, useCallback, useImperativeHandle } from 'react';

import { Image } from 'expo-image';
import * as MediaLibrary from 'expo-media-library';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { CARD_HEIGHT, CARD_WIDTH, SWIPE_THRESHOLD } from '../constants/layout';

type Asset = MediaLibrary.Asset;

interface Props {
  photo: Asset;
  index: number;
  onSwipeLeft: (photo: Asset, nextIndex: number) => void;
  onSwipeRight: (nextIndex: number) => void;
}

export interface MediaCardRef {
  swipe: (direction: 'left' | 'right') => void;
}

export const MediaCard = forwardRef<MediaCardRef, Props>(
  ({ photo, index, onSwipeLeft, onSwipeRight }, ref) => {
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);
    const isAnimating = useSharedValue(false);

    const animateOff = useCallback(
      (direction: 'left' | 'right') => {
        if (isAnimating.value) return;
        isAnimating.value = true;
        const targetX = direction === 'left' ? -CARD_WIDTH * 2 : CARD_WIDTH * 2;
        const nextIndex = index + 1;
        translateX.value = withTiming(targetX, { duration: 250 }, () => {
          if (direction === 'left') {
            scheduleOnRN(onSwipeLeft, photo, nextIndex);
          } else {
            scheduleOnRN(onSwipeRight, nextIndex);
          }
        });
      },
      [index, photo, onSwipeLeft, onSwipeRight, isAnimating, translateX]
    );

    useImperativeHandle(ref, () => ({ swipe: animateOff }), [animateOff]);

    const panGesture = Gesture.Pan()
      .onUpdate(e => {
        if (!isAnimating.value) {
          translateX.value = e.translationX;
          translateY.value = e.translationY * 0.2;
        }
      })
      .onEnd(() => {
        if (isAnimating.value) return;
        if (translateX.value < -SWIPE_THRESHOLD) {
          scheduleOnRN(animateOff, 'left');
        } else if (translateX.value > SWIPE_THRESHOLD) {
          scheduleOnRN(animateOff, 'right');
        } else {
          translateX.value = withSpring(0);
          translateY.value = withSpring(0);
        }
      });

    const cardStyle = useAnimatedStyle(() => {
      const rotate = interpolate(
        translateX.value,
        [-200, 200],
        [-15, 15],
        Extrapolation.CLAMP
      );
      return {
        transform: [
          { translateX: translateX.value },
          { translateY: translateY.value },
          { rotate: `${rotate}deg` },
        ],
      };
    });

    const deleteOverlayStyle = useAnimatedStyle(() => ({
      opacity: interpolate(
        translateX.value,
        [-SWIPE_THRESHOLD, 0],
        [1, 0],
        Extrapolation.CLAMP
      ),
    }));

    const keepOverlayStyle = useAnimatedStyle(() => ({
      opacity: interpolate(
        translateX.value,
        [0, SWIPE_THRESHOLD],
        [0, 1],
        Extrapolation.CLAMP
      ),
    }));

    const isVideo = photo.mediaType === 'video';

    return (
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.card, cardStyle]}>
          <Image
            source={{ uri: photo.uri }}
            style={styles.image}
            contentFit="cover"
            transition={100}
          />
          {isVideo && (
            <View style={styles.videoBadge}>
              <Text style={styles.videoBadgeText}>▶ VIDEO</Text>
            </View>
          )}
          <Animated.View
            style={[styles.overlay, styles.deleteOverlay, deleteOverlayStyle]}
          >
            <Text style={styles.overlayText}>DELETE</Text>
          </Animated.View>
          <Animated.View
            style={[styles.overlay, styles.keepOverlay, keepOverlayStyle]}
          >
            <Text style={styles.overlayText}>KEEP</Text>
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    );
  }
);

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#222',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteOverlay: {
    backgroundColor: 'rgba(220, 38, 38, 0.55)',
  },
  keepOverlay: {
    backgroundColor: 'rgba(22, 163, 74, 0.55)',
  },
  overlayText: {
    color: '#fff',
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: 4,
  },
  videoBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  videoBadgeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
