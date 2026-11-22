import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ACTION_LABELS, TRIP_LABELS } from '../constants/messages.mjs';
import { COLORS, INPUT_LIMITS, SPACING } from '../constants/theme';
import DatePickerField from './DatePickerField';
import styles from './SavedListsPanel.styles';

/** @param {{ visible: boolean, editing: boolean, name: string, startDate: string, endDate: string, errorMessage: string, onNameChange: (name: string) => void, onStartDateChange: (startDate: string) => void, onEndDateChange: (endDate: string) => void, onClose: () => void, onSave: () => void }} props */
export default function TripEditorDialog({
  visible,
  editing,
  name,
  startDate,
  endDate,
  errorMessage,
  onNameChange,
  onStartDateChange,
  onEndDateChange,
  onClose,
  onSave,
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={[
          styles.dialogOverlay,
          {
            paddingTop: Math.max(insets.top, SPACING.md),
            paddingBottom: Math.max(insets.bottom, SPACING.md),
          },
        ]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={styles.dialogBackdrop} onPress={onClose} />
        <Pressable
          style={styles.dialogContent}
          onPress={(event) => event.stopPropagation()}
        >
          <Text style={styles.dialogTitle}>
            {editing ? TRIP_LABELS.edit : TRIP_LABELS.createTitle}
          </Text>
          <TextInput
            maxLength={INPUT_LIMITS.listName}
            placeholder={TRIP_LABELS.namePlaceholder}
            placeholderTextColor={COLORS.placeholder}
            value={name}
            onChangeText={onNameChange}
            style={styles.dialogNameInput}
          />
          <Text style={styles.tripDateLabel}>{TRIP_LABELS.startDate}</Text>
          <DatePickerField
            label={TRIP_LABELS.startDateAccessibility}
            value={startDate}
            onChangeText={onStartDateChange}
          />
          <Text style={styles.tripDateLabel}>{TRIP_LABELS.endDate}</Text>
          <DatePickerField
            label={TRIP_LABELS.endDateAccessibility}
            value={endDate}
            onChangeText={onEndDateChange}
          />
          {errorMessage ? <Text style={styles.dialogError}>{errorMessage}</Text> : null}
          <View style={styles.dialogActions}>
            <TouchableOpacity onPress={onClose} style={styles.dialogCancelButton}>
              <Text style={styles.dialogCancelText}>{ACTION_LABELS.cancel}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onSave} style={styles.dialogSaveButton}>
              <Text style={styles.dialogSaveText}>
                {editing ? ACTION_LABELS.save : ACTION_LABELS.create}
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
