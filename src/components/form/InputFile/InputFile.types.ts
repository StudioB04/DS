import type { CustomFileType } from "$form/FormItem/FormItem.types";
import type { IconProps } from "$uikit";

export type InputFileSize = "sm" | "md" | "lg" | "xl";

export interface InputFileProps extends CustomFileType {
  size?: InputFileSize;
  value?: File[];
  defaultValue?: File[];
  onChange?: (files: File[]) => void;
  iconEnd?: IconProps["src"];
  browseLabel?: string;
  dropLabel?: string;
  countLabel?: (count: number) => string;
  removeLabel?: (fileName: string) => string;
}
