import { Text, TouchableOpacity, View } from 'react-native';
import { LIST_LABELS } from '../constants/messages.mjs';
import styles from './SavedListsPanel.styles';

/** @param {{ onDismiss: () => void, dragHandlers: object }} props */
export default function SavedListsPanelHandle({ onDismiss, dragHandlers }) {
  return (
    <View {...dragHandlers}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={LIST_LABELS.closePanel}
        onPress={onDismiss}
        style={styles.handleArea}
      >
        <View style={styles.handle} />
      </TouchableOpacity>
      <Text style={styles.title}>{LIST_LABELS.panelTitle}</Text>
      <Text style={styles.subtitle}>{LIST_LABELS.panelSubtitle}</Text>
    </View>
  );
}
