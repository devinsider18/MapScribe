import { MaterialIcons } from '@expo/vector-icons';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { LIST_LABELS } from '../constants/messages.mjs';
import { COLORS, ICON_SIZE } from '../constants/theme';
import styles from './SavedListsPanel.styles';

/**
 * @param {{
 *   loadError: string | null,
 *   searchQuery: string,
 *   onSearchQueryChange: (query: string) => void,
 *   onCreateList: () => void
 * }} props
 */
export default function SavedListsSearchHeader({
  loadError,
  searchQuery,
  onSearchQueryChange,
  onCreateList,
}) {
  return (
    <>
      {loadError ? <Text style={styles.error}>{loadError}</Text> : null}
      <View style={styles.searchBox}>
        <MaterialIcons name="search" size={ICON_SIZE.medium} color={COLORS.textMuted} />
        <TextInput
          accessibilityLabel={LIST_LABELS.searchAccessibility}
          placeholder={LIST_LABELS.searchPlaceholder}
          placeholderTextColor={COLORS.placeholder}
          value={searchQuery}
          onChangeText={onSearchQueryChange}
          style={styles.searchInput}
          returnKeyType="search"
        />
      </View>
      <TouchableOpacity
        accessibilityRole="button"
        onPress={onCreateList}
        style={styles.createListButton}
      >
        <MaterialIcons name="add" size={ICON_SIZE.action} color={COLORS.textPrimary} />
        <Text style={styles.createListButtonText}>{LIST_LABELS.create}</Text>
      </TouchableOpacity>
    </>
  );
}
