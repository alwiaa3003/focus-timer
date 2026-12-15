import { invoke, isTauri } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import {
  isPermissionGranted,
  requestPermission,
  sendNotification,
} from "@tauri-apps/plugin-notification";

const report = (err: unknown) => console.error("[focus-timer]", err);

export async function notify(title: string, body: string) {
  if (!isTauri()) return;
  try {
    const granted =
      (await isPermissionGranted()) || (await requestPermission()) === "granted";
    if (granted) sendNotification({ title, body });
  } catch (err) {
    report(err);
  }
}

export function updateTray(tooltip: string, running: boolean) {
  if (isTauri()) invoke("update_tray", { tooltip, running }).catch(report);
}

export function onDesktopEvent(name: "tick" | "tray-toggle", handler: () => void) {
  if (!isTauri()) return () => {};
  const off = listen(name, handler);
  off.catch(report);
  return () => void off.then((f) => f(), () => {});
}

export function minimizeWindow() {
  if (isTauri()) getCurrentWindow().minimize().catch(report);
}

export function closeWindow() {
  if (isTauri()) getCurrentWindow().close().catch(report);
}
