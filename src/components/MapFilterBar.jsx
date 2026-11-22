import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MAP_FILTER_ALL } from '../constants/mapConfig';
import { MAP_FILTER_LABELS } from '../constants/messages.mjs';
import { PLACE_PROGRESS } from '../constants/placeProgress.mjs';
import { COLORS, RADII, SPACING } from '../constants/theme';

/**
 * @param {{
 *   filters: { listType: string, progress: string },
 *   listCategories: { id: string, label: string }[],
 *   onFiltersChange: (filters: { listType: string, progress: string }) => void,
 *   top: number
 * }} props
 */
export default function MapFilterBar({ filters, listCategories, onFiltersChange, top }) {
  return (
    <View style={[styles.container, { top }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <FilterChip
          label={MAP_FILTER_LABELS.allLists}
          selected={filters.listType === MAP_FILTER_ALL}
          onPress={() => onFiltersChange({ ...filters, listType: MAP_FILTER_ALL })}
        />
        {listCategories.map((category) => (
          <FilterChip
            key={category.id}
            label={category.label}
            selected={filters.listType === category.id}
            onPress={() => onFiltersChange({ ...filters, listType: category.id })}
          />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {[
          { id: MAP_FILTER_ALL, label: MAP_FILTER_LABELS.anyStatus },
          { id: PLACE_PROGRESS.unvisited, label: MAP_FILTER_LABELS.notVisited },
          { id: PLACE_PROGRESS.planned, label: MAP_FILTER_LABELS.planned },
          { id: PLACE_PROGRESS.visited, label: MAP_FILTER_LABELS.visited },
        ].map((option) => (
          <FilterChip
            key={option.id}
            label={option.label}
            selected={filters.progress === option.id}
            onPress={() => onFiltersChange({ ...filters, progress: option.id })}
          />
        ))}
      </ScrollView>
    </View>
  );
}

/**
 * @param {{ label: string, selected: boolean, onPress: () => void }} props
 */
function FilterChip({ label, selected, onPress }) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.filterChip, selected && styles.filterChipSelected]}
    >
      <Text style={[styles.filterChipText, selected && styles.filterChipTextSelected]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: SPACING.sm,
    right: SPACING.sm,
    gap: SPACING.xs,
  },
  filterChip: {
    minHeight: 34,
    justifyContent: 'center',
    marginRight: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.white,
    elevation: 2,
  },
  filterChipSelected: {
    backgroundColor: COLORS.primaryContainer,
  },
  filterChipText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  filterChipTextSelected: {
    color: COLORS.primary,
  },
});
