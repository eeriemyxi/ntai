import { useLogsStore } from "./features/logs";
import { usePresetStore } from "./features/tags";
import { type Theme, useThemeStore } from "./features/theming";
import type { GalleryItem } from "./fetching";
import { useCoreStore } from "./stores/core";

export interface BackupState {
  useCubariLinks: boolean;
  activePreset: number;
  activeTheme: Theme;
  presets: { name: string; tagList: string[]; blacklistEnabled: boolean; }[];
  logItems: Record<number, GalleryItem[]>;
}

export function importSettings(data: BackupState) {
  useCoreStore.setState({ useCubariLinks: data.useCubariLinks });
  usePresetStore.setState({ activePreset: data.activePreset, presets: data.presets });
  useThemeStore.setState({ activeTheme: data.activeTheme });
  useLogsStore.setState({ items: data.logItems });
}

export function exportSettings(): BackupState {
  const coreStore = useCoreStore.getState();
  const presetStore = usePresetStore.getState();
  const themeStore = useThemeStore.getState();
  const logStore = useLogsStore.getState();
  const data: BackupState = {
    useCubariLinks: coreStore.useCubariLinks,
    activePreset: presetStore.activePreset,
    activeTheme: themeStore.activeTheme,
    presets: presetStore.presets,
    logItems: logStore.items,
  };
  return data;
}

export function serializeSettings(data: BackupState): string {
  return JSON.stringify(data);
}

export function parseSettings(data: string): BackupState {
  return JSON.parse(data);
}
