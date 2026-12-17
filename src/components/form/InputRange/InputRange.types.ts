import type { CustomRangeType } from "$form/FormItem/FormItem.types";

interface InputRangeBaseProps extends CustomRangeType {
  min?: number;
  max?: number;
  step?: number;
  showInput?: boolean;
  showBounds?: boolean;
}

export interface InputRangeSingleProps extends InputRangeBaseProps {
  dual?: false;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  minGap?: never;
  minLabel?: never;
  maxLabel?: never;
}

export interface InputRangeDualProps extends InputRangeBaseProps {
  dual: true;
  value?: [number, number];
  defaultValue?: [number, number];
  onChange?: (value: [number, number]) => void;
  minGap?: number;
  minLabel?: string;
  maxLabel?: string;
}

export type InputRangeProps = InputRangeSingleProps | InputRangeDualProps;

export interface RangeBoxProps {
  value: number;
  step: number;
  decimals: number;
  label: string;
  disabled?: boolean;
  invalid?: boolean;
  describedBy: string;
  onCommit: (value: number) => void;
}
