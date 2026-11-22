import { useMemo } from 'react';
import { PanResponder } from 'react-native';
import { PANEL_DRAG_LAYOUT } from '../constants/mapConfig';

/**
 * @param {() => void} onStart
 * @param {(distance: number) => void} onDrag
 * @param {(distance: number, velocity: number) => void} onEnd
 */
export default function usePanelDrag(onStart, onDrag, onEnd) {
  return useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_event, { dx, dy }) => (
      dy > PANEL_DRAG_LAYOUT.startThreshold && Math.abs(dy) > Math.abs(dx)
    ),
    onMoveShouldSetPanResponder: (_event, { dx, dy }) => (
      dy > PANEL_DRAG_LAYOUT.startThreshold && Math.abs(dy) > Math.abs(dx)
    ),
    onPanResponderGrant: onStart,
    onPanResponderMove: (_event, { dy }) => onDrag(dy),
    onPanResponderTerminationRequest: () => false,
    onPanResponderRelease: (_event, { dy, vy }) => onEnd(dy, vy),
    onPanResponderTerminate: (_event, { dy, vy }) => onEnd(dy, vy),
  }), [onStart, onDrag, onEnd]);
}
