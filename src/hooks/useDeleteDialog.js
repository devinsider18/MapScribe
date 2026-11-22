import { useState } from 'react';

/**
 * @typedef {{ title: string, message: string, onConfirm: () => void }} DeleteDialog
 */

export default function useDeleteDialog() {
  const [deleteDialog, setDeleteDialog] = useState(
    /** @type {DeleteDialog | null} */ (null)
  );

  const closeDeleteDialog = () => setDeleteDialog(null);
  const confirmDeleteDialog = () => {
    const confirm = deleteDialog?.onConfirm;
    setDeleteDialog(null);
    confirm?.();
  };

  return {
    deleteDialog,
    setDeleteDialog,
    closeDeleteDialog,
    confirmDeleteDialog,
  };
}
