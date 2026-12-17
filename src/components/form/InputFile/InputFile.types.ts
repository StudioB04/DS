import type { ComponentProps } from "react";
import type { CustomFileType } from "$form/FormItem/FormItem.types";
import type { IconProps } from "$uikit";
import type { Size } from "$/types";

export interface InputFileProps extends CustomFileType {
  size?: Size | "xl";
  value?: File[];
  defaultValue?: File[];
  onChange?: (files: File[]) => void;
  icon?: IconProps["src"];
  uploadLabel?: string;
  dropLabel?: string;
  countLabel?: (count: number) => string;
  removeLabel?: (fileName: string) => string;
}

export interface FileItemsProps extends ComponentProps<"ul"> {
  files: File[];
  disabled?: boolean;
  bulleted?: boolean;
  removeLabel: (fileName: string) => string;
  onRemove: (index: number) => void;
}
