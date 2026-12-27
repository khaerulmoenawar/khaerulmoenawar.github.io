"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type DrawerTab = "message" | "cv";

interface SiteOverlayContextValue {
  drawerOpen: boolean;
  drawerTab: DrawerTab;
  lightboxOpen: boolean;
  openDrawer: (tab?: DrawerTab) => void;
  closeDrawer: () => void;
  setDrawerTab: (tab: DrawerTab) => void;
  openLightbox: () => void;
  closeLightbox: () => void;
}

const SiteOverlayContext = createContext<SiteOverlayContextValue | null>(null);

export function SiteOverlayProvider({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("message");
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const openDrawer = useCallback((tab: DrawerTab = "message") => {
    setDrawerTab(tab);
    setDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  const openLightbox = useCallback(() => {
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  // Pause Lenis & lock scroll cleanly while any overlay is open
  useEffect(() => {
    const anyOpen = drawerOpen || lightboxOpen;
    if (!anyOpen) return;

    window.__kmLenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        setLightboxOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.__kmLenis?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen, lightboxOpen]);

  return (
    <SiteOverlayContext.Provider
      value={{
        drawerOpen,
        drawerTab,
        lightboxOpen,
        openDrawer,
        closeDrawer,
        setDrawerTab,
        openLightbox,
        closeLightbox,
      }}
    >
      {children}
    </SiteOverlayContext.Provider>
  );
}

export function useSiteOverlay() {
  const ctx = useContext(SiteOverlayContext);
  if (!ctx) {
    throw new Error("useSiteOverlay must be used within SiteOverlayProvider");
  }
  return ctx;
}
