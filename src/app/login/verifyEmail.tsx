import AppTextInput from "@/components/InputsComponents/Apptextinput";
import { api, setAuthToken } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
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

type VerifyEmailForm = {
  code: string;
};

export default function VerifyEmail() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { colors } = useTheme();
  const { email: routeEmail } = useLocalSearchParams<{ email?: string }>();
  const email = routeEmail ?? "";
  const [countdown, setCountdown] = useState(60);
  const [isResending, setIsResending] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<VerifyEmailForm>({
    defaultValues: { code: "" },
    mode: "onChange",
  });

  useEffect(() => {
    if (countdown === 0) return;
    const timer = setTimeout(() => setCountdown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const onSubmit = async (values: VerifyEmailForm) => {
    try {
      const { data } = await api.post<{ token: string }>(
        "/auth/confirm-signup",
        { email, code: values.code },
      );
      await setAuthToken(data.token);
      queryClient.clear();
      router.replace("/(tabs)");
    } catch (error) {
      showAuthRequestError(error);
    }
  };

  const resendCode = async () => {
    setIsResending(true);
    try {
      await api.post("/auth/resend-signup-code", { email });
      setCountdown(60);
      Toast.show({
        type: "success",
        text1: "إعادة إرسال الرمز",
        text2: "تم إرسال رمز جديد",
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
            تأكيد البريد الإلكتروني
          </Text>
        </View>

        <ScrollView contentContainerStyle={{ padding: 20, gap: 24 }}>
          <View className="gap-1.5">
            <Text className="text-2xl font-bold text-left text-[#0F113C] dark:text-[#F3F4F6]">
              تحقق من بريدك الإلكتروني
            </Text>
            <Text className="text-sm leading-6 text-left text-[#9CA3AF] dark:text-[#A1A1AA]">
              أدخل الرمز المكون من 6 أرقام المرسل إلى {email}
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
              <Text className="text-base font-bold text-white">تأكيد الرمز</Text>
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
