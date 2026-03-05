import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.35;
export const CARD_WIDTH = SCREEN_WIDTH - 24;
export const CARD_HEIGHT = SCREEN_HEIGHT * 0.62;
export { SCREEN_WIDTH };
