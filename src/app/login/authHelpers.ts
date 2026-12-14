import axios from "axios";
import Toast from "react-native-toast-message";

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function showAuthRequestError(error: unknown): void {
  const message = axios.isAxiosError<{ error?: string }>(error)
    ? error.response
      ? error.response.data?.error ?? "حاول مرة أخرى"
      : "تعذر الاتصال بالخادم"
    : "تعذر الاتصال بالخادم";

  Toast.show({
    type: "error",
    text1: "حدث خطأ",
    text2: message,
  });
}
