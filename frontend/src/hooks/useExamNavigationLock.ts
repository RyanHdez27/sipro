"use client";

import { useEffect, useRef } from "react";

interface UseExamNavigationLockOptions {
  enabled: boolean;
  onAttemptNavigateAway: () => void;
}

export function useExamNavigationLock({
  enabled,
  onAttemptNavigateAway,
}: UseExamNavigationLockOptions) {
  // Las refs evitan re-registrar listeners cada vez que cambia el estado de la prueba.
  const enabledRef = useRef(enabled);
  const onAttemptRef = useRef(onAttemptNavigateAway);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    onAttemptRef.current = onAttemptNavigateAway;
  }, [onAttemptNavigateAway]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    // Se agrega una entrada extra al historial para interceptar el botón atrás.
    window.history.pushState({ siproExamLock: true }, "", window.location.href);

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!enabledRef.current) {
        return;
      }

      // El navegador mostrará su propia advertencia al recargar o cerrar la pestaña.
      event.preventDefault();
      event.returnValue = "";
    };

    const handlePopState = () => {
      if (!enabledRef.current) {
        return;
      }

      // Reponemos el historial para mantener al estudiante dentro de la vista actual.
      window.history.pushState({ siproExamLock: true }, "", window.location.href);
      onAttemptRef.current();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [enabled]);
}
