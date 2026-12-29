import { useState, useCallback } from "react";

export function useConfirm() {
  const [state, setState] = useState({
    isOpen: false,
    title: "",
    description: "",
    confirmText: "Confirm",
    confirmVariant: "danger",
    requireReason: true,
    onConfirm: null,
  });

  const confirm = useCallback(
    ({
      title = "Confirm Administrative Action",
      description,
      confirmText = "Confirm",
      confirmVariant = "danger",
      requireReason = true,
      onConfirm,
    }) => {
      setState({
        isOpen: true,
        title,
        description,
        confirmText,
        confirmVariant,
        requireReason,
        onConfirm,
      });
    },
    []
  );

  const close = useCallback(() => {
    setState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  return {
    ...state,
    confirm,
    close,
  };
}
export default useConfirm;
