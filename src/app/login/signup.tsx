import AppTextInput from "@/components/InputsComponents/Apptextinput";
import EmailInput from "@/components/InputsComponents/EmailInput";
import { api } from "@/lib/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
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
import { useTheme } from "@/theme/ThemeProvider";
import { isValidEmail, showAuthRequestError } from "./authHelpers";

type SignUpForm = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export default function SignUp() {
  const router = useRouter();
  const { colors } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const {
    control,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = useForm<SignUpForm>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const onSubmit = async (values: SignUpForm) => {
    try {
      const email = values.email.trim();
      await api.post("/auth/signup", {
        name: values.name.trim(),
        email,
        password: values.password,
      });
      router.push({ pathname: "/login/verifyEmail", params: { email } });
    } catch (error) {
      showAuthRequestError(error);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F0F1FA] dark:bg-[#0B0D1D]">
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <View className="flex-row items-center justify-start gap-2 px-4 py-4 border-b border-[#0F113C] dark:border-[#36384D]">
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-forward" size={22} color={colors.text} />
          </Pressable>
          <Text className="text-lg font-bold text-[#0F113C] dark:text-[#F3F4F6]">إنشاء حساب</Text>
        </View>

        <ScrollView contentContainerStyle={{ padding: 20, gap: 24 }}>
          <View className="gap-1.5">
            <Text className="text-2xl font-bold text-left text-[#0F113C] dark:text-[#F3F4F6]">
              أنشئ حسابك في سكن
            </Text>
            <Text className="text-sm text-left text-[#9CA3AF] dark:text-[#A1A1AA]">
              ابدأ رحلتك في البحث عن السكن المناسب
            </Text>
          </View>

          <AppTextInput
            control={control}
            name="name"
            label="الاسم*"
            placeholder="الاسم الكامل"
            rules={{
              required: "الاسم مطلوب",
              validate: (value) =>
                value.trim().length > 0 || "الاسم مطلوب",
              maxLength: {
                value: 60,
                message: "يجب ألا يتجاوز الاسم 60 حرفاً",
              },
            }}
          />

          <EmailInput
            control={control}
            name="email"
            rules={{
              required: "البريد الإلكتروني مطلوب",
              validate: (value) =>
                isValidEmail(value) || "أدخل بريداً إلكترونياً صحيحاً",
            }}
          />

          <AppTextInput
            control={control}
            name="password"
            label="كلمة المرور*"
            placeholder="أدخل 8 احرف على الأقل"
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
            secureTextEntry={!showPassword}
            rightElement={
              <Pressable onPress={() => setShowPassword((prev) => !prev)}>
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
            label="تأكيد كلمة المرور*"
            placeholder="أعد إدخال كلمة المرور"
            rules={{
              required: "تأكيد كلمة المرور مطلوب",
              validate: (value) =>
                value === watch("password") || "كلمتا المرور غير متطابقتين",
            }}
            secureTextEntry={!showConfirmPassword}
            rightElement={
              <Pressable
                onPress={() => setShowConfirmPassword((prev) => !prev)}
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
                إنشاء حساب
              </Text>
            )}
          </Pressable>

          <View className="flex-row justify-center gap-1 mt-2">
            <Pressable onPress={() => router.push("/login/login")}>
              <Text className="text-sm font-bold text-[#10B981]">
                تسجيل الدخول
              </Text>
            </Pressable>
            <Text className="text-sm text-[#6B7280] dark:text-[#A1A1AA]">لديك حساب بالفعل؟</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
