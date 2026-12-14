import EmailInput from "@/components/InputsComponents/EmailInput";
import { api } from "@/lib/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { useTheme } from "@/theme/ThemeProvider";
import { isValidEmail, showAuthRequestError } from "./authHelpers";

type ForgotPasswordForm = {
  email: string;
};

export default function ForgotPassword() {
  const router = useRouter();
  const { colors } = useTheme();
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ForgotPasswordForm>({
    defaultValues: { email: "" },
    mode: "onChange",
  });

  const onSubmit = async (values: ForgotPasswordForm) => {
    const email = values.email.trim();
    try {
      await api.post("/auth/forgot-password", { email });
      Toast.show({
        type: "success",
        text1: "إرسال الرمز",
        text2: "إذا كان البريد مسجلاً فسيصلك رمز التحقق",
      });
      router.push({ pathname: "/login/resetPassword", params: { email } });
    } catch (error) {
      showAuthRequestError(error);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F0F1FA] dark:bg-[#0B0D1D]">
      <View className="flex-row items-center justify-start gap-2 px-4 py-4 border-b border-[#0F113C] dark:border-[#36384D]">
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-forward" size={22} color={colors.text} />
        </Pressable>
        <Text className="text-lg font-bold text-[#0F113C] dark:text-[#F3F4F6]">
          نسيت كلمة المرور
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 24 }}>
        <View className="gap-1.5">
          <Text className="text-2xl font-bold text-left text-[#0F113C] dark:text-[#F3F4F6]">
            استعادة كلمة المرور
          </Text>
          <Text className="text-sm leading-6 text-left text-[#9CA3AF] dark:text-[#A1A1AA]">
            أدخل بريدك الإلكتروني المسجل في سكن، وسنرسل لك رمز تحقق لإعادة تعيين كلمة
            المرور.
          </Text>
        </View>

        <EmailInput
          control={control}
          name="email"
          rules={{
            required: "البريد الإلكتروني مطلوب",
            validate: (value) =>
              isValidEmail(value) || "أدخل بريداً إلكترونياً صحيحاً",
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
            <Text className="text-base font-bold text-white">
              إرسال رمز التحقق
            </Text>
          )}
        </Pressable>

        <View className="flex-row justify-center gap-1 mt-2">
          <Pressable onPress={() => router.push("/login/login")}>
            <Text className="text-sm font-bold text-[#10B981]">
              تسجيل الدخول
            </Text>
          </Pressable>
          <Text className="text-sm text-[#6B7280] dark:text-[#A1A1AA]">تذكرت كلمة المرور؟</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
