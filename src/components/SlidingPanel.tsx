import type { ReactNode } from 'react';
import { Animated, StyleSheet, useWindowDimensions } from 'react-native';

type Props = {
  top: number;
  progress: Animated.Value;
  bottomBarHeight: number;
  children: ReactNode;
};

export default function SlidingPanel({
  top,
  progress,
  bottomBarHeight,
  children,
}: Props) {
  const { height: screenHeight } = useWindowDimensions();
  const panelHeight = Math.max(0, screenHeight - top - bottomBarHeight);
  return (
    <Animated.View
      style={[
        styles.panelContainer,
        {
          top,
          bottom: bottomBarHeight,
          transform: [{
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [panelHeight, 0],
            }),
          }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panelContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
});
