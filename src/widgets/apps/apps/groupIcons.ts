import { BriefcaseBusiness, CodeXml, Folder, Gamepad2 } from "lucide-react";

export const GROUP_ICONS = {
  folder: { label: "Folder", Icon: Folder },
  gamepad: { label: "Gaming", Icon: Gamepad2 },
  code: { label: "Code", Icon: CodeXml },
  briefcase: { label: "Work", Icon: BriefcaseBusiness },
} as const;
