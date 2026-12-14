import AppTextInput from "@/components/InputsComponents/Apptextinput";
import { api } from "@/lib/api";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { useTheme } from "@/theme/ThemeProvider";
import { showAuthRequestError } from "./authHelpers";

type ResetPasswordForm = {
  code: string;
  newPassword: string;
  confirmPassword: string;
};

export default function ResetPassword() {
  const router = useRouter();
  const { colors } = useTheme();
  const { email: routeEmail } = useLocalSearchParams<{ email?: string }>();
  const email = routeEmail ?? "";
  const [countdown, setCountdown] = useState(60);
  const [isResending, setIsResending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const {
    control,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = useForm<ResetPasswordForm>({
    defaultValues: { code: "", newPassword: "", confirmPassword: "" },
    mode: "onChange",
  });

  useEffect(() => {
    if (countdown === 0) return;
    const timer = setTimeout(() => setCountdown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const onSubmit = async (values: ResetPasswordForm) => {
    try {
      await api.post("/auth/reset-password", {
        email,
        code: values.code,
        newPassword: values.newPassword,
      });
      Toast.show({
        type: "success",
        text1: "تم تغيير كلمة المرور",
      });
      router.replace("/login/login");
    } catch (error) {
      showAuthRequestError(error);
    }
  };

  const resendCode = async () => {
    setIsResending(true);
    try {
      await api.post("/auth/forgot-password", { email });
      setCountdown(60);
      Toast.show({
        type: "success",
        text1: "إرسال الرمز",
        text2: "إذا كان البريد مسجلاً فسيصلك رمز التحقق",
      });
    } catch (error) {
      showAuthRequestError(error);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F0F1FA] dark:bg-[#0B0D1D]">
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <View className="flex-row items-center justify-start gap-2 px-4 py-4 border-b border-[#0F113C] dark:border-[#36384D]">
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-forward" size={22} color={colors.text} />
          </Pressable>
          <Text className="text-lg font-bold text-[#0F113C] dark:text-[#F3F4F6]">
            إعادة تعيين كلمة المرور
          </Text>
        </View>

        <ScrollView contentContainerStyle={{ padding: 20, gap: 24 }}>
          <View className="gap-1.5">
            <Text className="text-2xl font-bold text-left text-[#0F113C] dark:text-[#F3F4F6]">
              اختر كلمة مرور جديدة
            </Text>
            <Text className="text-sm leading-6 text-left text-[#9CA3AF] dark:text-[#A1A1AA]">
              أدخل رمز التحقق المرسل إلى {email}
            </Text>
          </View>

          <AppTextInput
            control={control}
            name="code"
            label="رمز التحقق*"
            placeholder="000000"
            keyboardType="number-pad"
            maxLength={6}
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            sanitizeText={(value) => value.replace(/\D/g, "")}
            rules={{
              required: "رمز التحقق مطلوب",
              pattern: {
                value: /^\d{6}$/,
                message: "أدخل الرمز المكون من 6 أرقام",
              },
            }}
          />

          <AppTextInput
            control={control}
            name="newPassword"
            label="كلمة المرور الجديدة*"
            placeholder="أدخل 8 أحرف على الأقل"
            secureTextEntry={!showPassword}
            rules={{
              required: "كلمة المرور مطلوبة",
              minLength: {
                value: 8,
                message: "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل",
              },
              maxLength: {
                value: 128,
                message: "يجب ألا تتجاوز كلمة المرور 128 حرفاً",
              },
            }}
            rightElement={
              <Pressable onPress={() => setShowPassword((previous) => !previous)}>
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="#9CA3AF"
                />
              </Pressable>
            }
          />

          <AppTextInput
            control={control}
            name="confirmPassword"
            label="تأكيد كلمة المرور الجديدة*"
            placeholder="أعد إدخال كلمة المرور"
            secureTextEntry={!showConfirmPassword}
            rules={{
              required: "تأكيد كلمة المرور مطلوب",
              validate: (value) =>
                value === watch("newPassword") || "كلمتا المرور غير متطابقتين",
            }}
            rightElement={
              <Pressable
                onPress={() => setShowConfirmPassword((previous) => !previous)}
              >
                <Ionicons
                  name={
                    showConfirmPassword ? "eye-off-outline" : "eye-outline"
                  }
                  size={20}
                  color="#9CA3AF"
                />
              </Pressable>
            }
          />

          <Pressable
            onPress={handleSubmit(onSubmit)}
            disabled={isSubmitting}
            className={`items-center justify-center py-4 mt-2 rounded-xl bg-[#0F113C] dark:bg-[#2D3158] ${
              isSubmitting ? "opacity-60" : ""
            }`}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-base font-bold text-white">
                تغيير كلمة المرور
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={resendCode}
            disabled={countdown > 0 || isResending}
            className="items-center py-2"
          >
            {isResending ? (
              <ActivityIndicator color="#10B981" />
            ) : (
              <Text
                className={`text-sm font-bold ${
                  countdown > 0
                    ? "text-[#9CA3AF]"
                    : "text-[#10B981]"
                }`}
              >
                {countdown > 0
                  ? `إعادة إرسال الرمز (${countdown})`
                  : "إعادة إرسال الرمز"}
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
