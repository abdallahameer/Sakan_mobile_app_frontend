import { ReactNode, useState } from "react";
import {
  Control,
  Controller,
  FieldPath,
  FieldValues,
  RegisterOptions,
} from "react-hook-form";
import {
  KeyboardTypeOptions,
  TextInput as RNTextInput,
  TextInputProps as RNTextInputProps,
  Text,
  View,
} from "react-native";
import { useTheme } from "@/theme/ThemeProvider";

type BaseProps<TFieldValues extends FieldValues> = {
  label?: string;
  placeholder?: string;
  error?: string;
  multiline?: boolean;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  editable?: boolean;
  containerClassName?: string;
  rightElement?: ReactNode;
  maxLength?: number;
  sanitizeText?: (text: string) => string;
  rules?: RegisterOptions<TFieldValues, FieldPath<TFieldValues>>;
} & Pick<
  RNTextInputProps,
  "autoCapitalize" | "autoCorrect" | "autoComplete" | "textContentType"
>;

type UncontrolledProps = BaseProps<FieldValues> & {
  value: string;
  onChangeText: (text: string) => void;
  control?: undefined;
  name?: undefined;
};

type ControlledProps<TFieldValues extends FieldValues> =
  BaseProps<TFieldValues> & {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  value?: undefined;
  onChangeText?: undefined;
  };

export type AppTextInputProps<TFieldValues extends FieldValues = FieldValues> =
  | UncontrolledProps
  | ControlledProps<TFieldValues>;

export default function AppTextInput<TFieldValues extends FieldValues>(
  props: AppTextInputProps<TFieldValues>,
) {
  const {
    label,
    placeholder,
    error,
    multiline = false,
    secureTextEntry = false,
    keyboardType = "default",
    editable = true,
    containerClassName = "",
    rightElement,
    maxLength,
    sanitizeText,
    autoCapitalize,
    autoCorrect,
    autoComplete,
    textContentType,
  } = props;

  const [isFocused, setIsFocused] = useState(false);
  const { colors } = useTheme();

  const sharedInputProps: RNTextInputProps = {
    placeholder,
    placeholderTextColor: "#9CA3AF",
    multiline,
    secureTextEntry,
    keyboardType,
    editable,
    autoCapitalize,
    autoCorrect,
    autoComplete,
    textContentType,
    maxLength,
    textAlign: "right",
    textAlignVertical: multiline ? "top" : "center",
    onFocus: () => setIsFocused(true),
    onBlur: () => setIsFocused(false),
    className: `px-3.5 text-[#0F113C] dark:text-[#F3F4F6] ${
      multiline ? "py-3.5 min-h-[120px]" : "py-3.5"
    }`,
  };

  const renderInput = (
    value: string,
    onChangeText: (text: string) => void,
    validationError?: string,
  ) => (
    <>
      <View
        className={`flex-row items-center border rounded-xl ${
          rightElement ? "px-3" : ""
        }`}
        style={{
          borderColor: error || validationError ? "#EF4444" : colors.primary,
          backgroundColor: editable ? colors.surface : colors.elevatedSurface,
        }}
      >
        <View className="flex-1">
          <RNTextInput
            {...sharedInputProps}
            value={value ?? ""}
            onChangeText={(text) =>
              onChangeText(sanitizeText ? sanitizeText(text) : text)
            }
          />
        </View>
        {rightElement}
      </View>
      {(error || validationError) && (
        <Text className="text-xs text-left text-[#EF4444]">
          {error ?? validationError}
        </Text>
      )}
    </>
  );

  return (
    <View className={`gap-2 ${containerClassName}`}>
      {label && (
        <Text className="text-base font-semibold text-left text-[#0F113C] dark:text-[#F3F4F6]">
          {label}
        </Text>
      )}

      {"control" in props && props.control ? (
        <Controller
          control={props.control}
          name={props.name}
          rules={props.rules}
          render={({ field: { value, onChange }, fieldState }) =>
            renderInput(value, onChange, fieldState.error?.message)
          }
        />
      ) : (
        renderInput(
          "value" in props ? props.value : "",
          "onChangeText" in props
            ? props.onChangeText
            : () => undefined,
        )
      )}
    </View>
  );
}
