import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ACTION_LABELS, LIST_LABELS } from '../constants/messages.mjs';
import { COLORS, INPUT_LIMITS as THEME_INPUT_LIMITS, SPACING } from '../constants/theme';
import ListColorPicker from './ListColorPicker';
import ListEmojiPicker from './ListEmojiPicker';
import styles from './SavedListsPanel.styles';

/** @typedef {ReturnType<typeof import('../hooks/useSavedMarkers').default>['markers'][number]} SavedPlace */
/** @typedef {ReturnType<typeof import('../hooks/useSavedMarkers').default>['listCategories'][number]} SavedListCategory */
/** @typedef {{ id: string, label: string, color: string, bg: string }} ListColorOption */

/** @param {{ visible: boolean, name: string, errorMessage: string, onNameChange: (name: string) => void, onClose: () => void, onSave: () => void }} props */
export function EditListNameDialog({
  visible,
  name,
  errorMessage,
  onNameChange,
  onClose,
  onSave,
}) {
  const insets = useSafeAreaInsets();
  return (
    <DialogShell visible={visible} onClose={onClose} insets={insets}>
      <Text style={styles.dialogTitle}>{LIST_LABELS.renameTitle}</Text>
      <TextInput
        maxLength={THEME_INPUT_LIMITS.listName}
        placeholder={LIST_LABELS.namePlaceholder}
        placeholderTextColor={COLORS.placeholder}
        value={name}
        onChangeText={onNameChange}
        onSubmitEditing={onSave}
        returnKeyType="done"
        style={styles.dialogNameInput}
      />
      {errorMessage ? <Text style={styles.dialogError}>{errorMessage}</Text> : null}
      <DialogActions
        cancelLabel={ACTION_LABELS.cancel}
        saveLabel={ACTION_LABELS.save}
        onClose={onClose}
        onSave={onSave}
      />
    </DialogShell>
  );
}

/** @param {{ visible: boolean, name: string, emoji: string, selectedColorId: string | null, onColorChange: (color: ListColorOption | null) => void, errorMessage: string, onNameChange: (name: string) => void, onEmojiChange: (emoji: string) => void, onClose: () => void, onCreate: () => void }} props */
export function CreateListDialog({
  visible,
  name,
  emoji,
  selectedColorId,
  onColorChange,
  errorMessage,
  onNameChange,
  onEmojiChange,
  onClose,
  onCreate,
}) {
  const insets = useSafeAreaInsets();
  return (
    <DialogShell visible={visible} onClose={onClose} insets={insets}>
      <Text style={styles.dialogTitle}>{LIST_LABELS.createTitle}</Text>
      <Text style={styles.dialogSubtitle}>{LIST_LABELS.createSubtitle}</Text>
      <ScrollView
        style={styles.dialogBody}
        contentContainerStyle={styles.dialogBodyContent}
        keyboardShouldPersistTaps="handled"
      >
        <TextInput
          maxLength={THEME_INPUT_LIMITS.listName}
          placeholder={LIST_LABELS.namePlaceholder}
          placeholderTextColor={COLORS.placeholder}
          value={name}
          onChangeText={onNameChange}
          onSubmitEditing={onCreate}
          returnKeyType="done"
          style={styles.dialogNameInput}
        />
        <Text style={styles.dialogEmojiLabel}>{LIST_LABELS.iconOptional}</Text>
        <Text style={styles.dialogHint}>{LIST_LABELS.chooseMapIcon}</Text>
        <ListEmojiPicker selectedEmoji={emoji} onEmojiChange={onEmojiChange} />
        <Text style={styles.dialogEmojiLabel}>{LIST_LABELS.colorOptional}</Text>
        <ListColorPicker
          selectedColorId={selectedColorId}
          onColorChange={onColorChange}
        />
        {errorMessage ? <Text style={styles.dialogError}>{errorMessage}</Text> : null}
      </ScrollView>
      <DialogActions
        cancelLabel={ACTION_LABELS.cancel}
        saveLabel={ACTION_LABELS.create}
        onClose={onClose}
        onSave={onCreate}
      />
    </DialogShell>
  );
}

/** @param {{ list: SavedListCategory | undefined, emoji: string, selectedColorId: string | null, errorMessage: string, onEmojiChange: (emoji: string) => void, onColorChange: (color: ListColorOption | null) => void, onClose: () => void, onSave: () => void }} props */
export function EditListIconDialog({
  list,
  emoji,
  selectedColorId,
  errorMessage,
  onEmojiChange,
  onColorChange,
  onClose,
  onSave,
}) {
  const insets = useSafeAreaInsets();
  return (
    <DialogShell visible={Boolean(list)} onClose={onClose} insets={insets}>
      <Text style={styles.dialogTitle}>{LIST_LABELS.appearanceTitle}</Text>
      <Text style={styles.dialogSubtitle}>{list?.label}</Text>
      <ScrollView
        style={styles.dialogBody}
        contentContainerStyle={styles.dialogBodyContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.dialogHint}>{LIST_LABELS.chooseMapIcon}</Text>
        <ListEmojiPicker
          selectedEmoji={emoji}
          onEmojiChange={onEmojiChange}
          defaultIcon={list?.icon}
          defaultColor={list?.color}
        />
        <Text style={styles.dialogEmojiLabel}>{LIST_LABELS.color}</Text>
        <ListColorPicker
          selectedColorId={selectedColorId}
          onColorChange={onColorChange}
        />
        {errorMessage ? <Text style={styles.dialogError}>{errorMessage}</Text> : null}
      </ScrollView>
      <DialogActions
        cancelLabel={ACTION_LABELS.cancel}
        saveLabel={ACTION_LABELS.save}
        onClose={onClose}
        onSave={onSave}
      />
    </DialogShell>
  );
}

/** @param {{ visible: boolean, onClose: () => void, insets: import('react-native-safe-area-context').EdgeInsets, children: import('react').ReactNode }} props */
function DialogShell({ visible, onClose, insets, children }) {
  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={onClose}>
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
          {children}
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** @param {{ cancelLabel: string, saveLabel: string, onClose: () => void, onSave: () => void }} props */
function DialogActions({ cancelLabel, saveLabel, onClose, onSave }) {
  return (
    <View style={styles.dialogActions}>
      <TouchableOpacity onPress={onClose} style={styles.dialogCancelButton}>
        <Text style={styles.dialogCancelText}>{cancelLabel}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onSave} style={styles.dialogSaveButton}>
        <Text style={styles.dialogSaveText}>{saveLabel}</Text>
      </TouchableOpacity>
    </View>
  );
}
