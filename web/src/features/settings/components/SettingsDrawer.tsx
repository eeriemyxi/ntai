import { exportSettings, importSettings, parseSettings, serializeSettings } from "@/backups";
import { notify } from "@/components/Notifications";
import { SimpleSwitch } from "@/components/SimpleSwitch";
import { Theme, useThemeStore } from "@/features/theming/";
import { useCoreStore } from "@/stores/core";
import { Button, Drawer, Group, Paper, Stack, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Settings } from "lucide-react";
import { FileDown, FileUp } from "lucide-react";
import { useShallow } from "zustand/react/shallow";

async function modifyClipboard(
  action: "read" | "write",
  text: string | undefined = undefined,
): Promise<string | null> {
  if (action == "read") {
    return navigator.clipboard.readText();
  }
  if (text === undefined) return null;
  const type = "text/plain";
  const clipboardItemData = {
    [type]: text,
  };
  const clipboardItem = new ClipboardItem(clipboardItemData);
  await navigator.clipboard.write([clipboardItem]);
  return null;
}

export function SettingsDrawer() {
  const coreStore = useCoreStore(
    useShallow((state) => ({
      useCubariLinks: state.useCubariLinks,
      setUseCubariLinks: state.setUseCubariLinks,
    })),
  );

  const [theme, setTheme] = useThemeStore(
    useShallow((state) => [state.activeTheme, state.setActiveTheme]),
  );

  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <Drawer opened={opened} onClose={close} title="Settings" position="right">
        <Stack gap="md">
          <SimpleSwitch
            label="Dark Mode"
            description="Enable dark mode"
            checked={theme === Theme.Dark}
            onChange={(event) => {
              setTheme(event.currentTarget.checked ? Theme.Dark : Theme.Light);
            }} />
          <SimpleSwitch
            label="Use Cubari"
            description="Use Cubari's nHentai proxy for the links"
            checked={coreStore.useCubariLinks === true}
            onChange={(event) => {
              coreStore.setUseCubariLinks(event.currentTarget.checked);
            }} />
          <Paper withBorder p="sm">
            <Stack justify="space-between">
              <div>
                <Text size="sm" fw={500}>
                  Storage
                </Text>
                <Text size="xs" c="dimmed">
                  Load settings from or export settings to your clipboard
                </Text>
              </div>

              <Group justify="space-between" grow>
                <Button
                  leftSection={<FileDown size={16} />}
                  variant="default"
                  onClick={async () => {
                    const data = await modifyClipboard("read") as string;
                    try {
                      const parsedSettings = parseSettings(data);
                      importSettings(parsedSettings);
                      notify({ message: "Successfully loaded the data." });
                    } catch (error) {
                      notify({ message: `Couldn't parse clipboard data: ${error}`, color: "red" });
                    }
                  }}>
                  Import
                </Button>
                <Button
                  leftSection={<FileUp size={16} />}
                  variant="default"
                  onClick={async () => {
                    const settings = exportSettings();
                    const serializedSettings = serializeSettings(settings);
                    await modifyClipboard("write", serializedSettings);
                    notify({ message: "Copied the data to clipboard." });
                  }}>
                  Export
                </Button>
              </Group>
            </Stack>
          </Paper>
        </Stack>
      </Drawer>

      <Button
        variant="default"
        color="dark"
        size="xs"
        fw="normal"
        onClick={open}
        leftSection={<Settings size={16} />}>
        Settings
      </Button>
    </>
  );
}
