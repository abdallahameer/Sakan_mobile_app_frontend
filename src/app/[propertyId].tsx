import { api } from "@/lib/api";
import type { Property } from "@/types";
import { PropertiesPage } from "@/types/property";
import {
  FontAwesome,
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import { InfiniteData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { VideoView, useVideoPlayer } from "expo-video";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useTheme } from "@/theme/ThemeProvider";

type PropertyDetails = Omit<Property, "location"> & {
  location: Omit<Property["location"], "address"> & { address?: string };
  phoneKey?: string;
  whatsAppKey?: string;
};

type PropertyMedia =
  | { type: "image"; uri: string }
  | { type: "video"; uri: string };

function PropertyVideo({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (videoPlayer) => {
    videoPlayer.loop = false;
    videoPlayer.muted = false;
  });

  return (
    <VideoView
      player={player}
      style={{ width: "100%", height: 320 }}
      contentFit="cover"
      nativeControls
    />
  );
}

function chunkPairs<T>(items: T[]): T[][] {
  const rows: T[][] = [];
  for (let index = 0; index < items.length; index += 2) {
    rows.push(items.slice(index, index + 2));
  }
  return rows;
}

export default function PropertyDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ propertyId: string | string[] }>();
  const propertyId = Array.isArray(params.propertyId)
    ? params.propertyId[0]
    : params.propertyId;
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [currentMedia, setCurrentMedia] = useState(0);

  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const queryClient = useQueryClient();
  const {
    data: property,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["property", propertyId],
    enabled: Boolean(propertyId),
    queryFn: async () => {
      const response = await api.get<
        PropertyDetails | { property: PropertyDetails }
      >(`/properties/${encodeURIComponent(propertyId!)}`);
      return "property" in response.data
        ? response.data.property
        : response.data;
    },
  });

  const handleFavorite = async () => {
    if (property == undefined) return;
    try {
      const shouldFavorite = !property.isFavorite;

      const res = shouldFavorite
        ? await api.post(`/favorites/${property.id}`)
        : await api.delete(`/favorites/${property.id}`);

      if (res.status < 200 || res.status >= 300) return;

      queryClient.setQueryData(
        ["property", propertyId],
        (oldData: Property | undefined) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            isFavorite: shouldFavorite,
          };
        },
      );

      queryClient.setQueriesData<InfiniteData<PropertiesPage>>(
        { queryKey: ["properties"] },
        (oldData) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              properties: page.properties.map((p) =>
                p.id === property.id ? { ...p, isFavorite: shouldFavorite } : p,
              ),
            })),
          };
        },
      );

      // Update favorites cache
      queryClient.setQueryData<InfiniteData<PropertiesPage>>(
        ["savedProperties"],
        (oldData) => {
          if (!oldData) return oldData;

          if (!shouldFavorite) {
            return {
              ...oldData,
              pages: oldData.pages.map((page) => ({
                ...page,
                properties: page.properties.filter((p) => p.id !== property.id),
              })),
            };
          }

          return oldData;
        },
      );

      if (shouldFavorite) {
        await queryClient.invalidateQueries({
          queryKey: ["savedProperties"],
        });
      }
    } catch (err) {
      console.error("Failed to update favorite:", err);
    }
  };

  if (isPending) {
    return (
      <SafeAreaView className="items-center justify-center flex-1 bg-[#F0F1FA] dark:bg-[#0B0D1D]">
        <ActivityIndicator size="large" color="#10B981" />
      </SafeAreaView>
    );
  }

  if (isError || !property) {
    return (
      <SafeAreaView className="items-center justify-center flex-1 gap-4 bg-[#F0F1FA] dark:bg-[#0B0D1D]">
        <Text className="text-base text-[#6B7280] dark:text-[#A1A1AA]">
          تعذر تحميل بيانات العقار
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text className="font-semibold text-[#10B981]">العودة</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const features = [
    property.kitchen && "مطبخ",
    property.annex && "ملحق",
    property.carEntrance && "مدخل سيارة",
    property.elevator && "مصعد",
    property.airConditioners && "مكيفات",
    property.water && "توفر الماء",
    property.electricity && "توفر الكهرباء",
    property.solarSystem && "نظام طاقة شمسية",
    property.roof && "سطح",
  ].filter((feature): feature is string => Boolean(feature));

  const propertyInfo = [
    {
      icon: "home-city-outline",
      label: "نوع العقار",
      value: property.propertyType === "residential" ? "سكني" : "تجاري",
    },
    {
      icon: "tag-outline",
      label: "نوع الإعلان",
      value: property.listingType === "rent" ? "للإيجار" : "للبيع",
    },
    {
      icon: "ruler-square",
      label: "المساحة",
      value: `${property.area} م²`,
    },
    {
      icon: "bed-outline",
      label: "غرف النوم",
      value: String(property.rooms),
    },
    {
      icon: "sofa-outline",
      label: "الصالات",
      value: String(property.livingRoom),
    },
    {
      icon: "toilet",
      label: "دورات المياه",
      value: String(property.bathrooms),
    },
    {
      icon: "stairs",
      label: "الطابق",
      value: String(property.floorNumber),
    },
    {
      icon: "home-outline",
      label: "عمر العقار",
      value: `${property.propertyAge} سنوات`,
    },
    {
      icon: "account-group-outline",
      label: "مناسب لـ",
      value: property.familyOrSingle === "family" ? "عائلات" : "أفراد",
    },
    {
      icon: "calendar-month-outline",
      label: "حالة العقار",
      value: property.propertyStatus === "ready" ? "جاهز" : "قيد الإنشاء",
    },
    {
      icon: "sofa-outline",
      label: "التأثيث",
      value: property.furnished ? "مفروش" : "غير مفروش",
    },
    {
      icon: "cash-clock",
      label: "طريقة الدفع",
      value:
        property.paymentType === "monthly"
          ? "شهري"
          : property.paymentType === "yearly"
            ? "سنوي"
            : "يومي",
    },
  ] as const;

  const phoneNumber = `${property.phoneKey ?? ""}${property.phone ?? ""}`;
  const whatsappNumber = `${property.whatsAppKey ?? property.phoneKey ?? ""}${property.whatsapp ?? property.phone ?? ""}`;
  const media: PropertyMedia[] = [
    ...(property.images ?? []).map((uri) => ({ type: "image" as const, uri })),
    ...(property.videos ?? []).map((uri) => ({ type: "video" as const, uri })),
  ];
  const selectedMedia =
    media.length > 0 ? media[Math.min(currentMedia, media.length - 1)] : undefined;

  return (
    <SafeAreaView className="flex-1 bg-[#F0F1FA] dark:bg-[#0B0D1D]" edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 33 }}>
        <View className="relative">
          {selectedMedia?.type === "video" ? (
            <PropertyVideo uri={selectedMedia.uri} />
          ) : selectedMedia?.type === "image" ? (
            <Image
              source={{ uri: selectedMedia.uri }}
              style={{ width: "100%", height: 320 }}
              onError={() => setCurrentMedia(0)}
            />
          ) : (
            <View className="items-center justify-center w-full h-80 bg-[#E5E7EB] dark:bg-[#22243A]">
              <Ionicons name="image-outline" size={40} color="#9CA3AF" />
            </View>
          )}

          <View className="absolute flex-row items-center justify-between w-full px-4 top-4">
            <Pressable
              onPress={() => router.back()}
              className="items-center justify-center bg-white rounded-full w-11 h-11 dark:bg-[#17192D]"
            >
              <Ionicons name="arrow-forward" size={22} color={colors.text} />
            </Pressable>

            <View className="flex-row items-center gap-3">
              <Pressable
                onPress={handleFavorite}
                className="items-center justify-center bg-white rounded-full w-11 h-11 dark:bg-[#17192D]"
              >
                <Ionicons
                  name={property.isFavorite ? "bookmark" : "bookmark-outline"}
                  size={20}
                  color={property.isFavorite ? "#3b82f6" : colors.text}
                />
              </Pressable>
              <Pressable className="items-center justify-center bg-white rounded-full w-11 h-11 dark:bg-[#17192D]">
                <Ionicons
                  name="share-social-outline"
                  size={20}
                  color={colors.text}
                />
              </Pressable>
            </View>
          </View>

          {media.length > 0 && (
            <Pressable
              onPress={() =>
                setCurrentMedia((index) => (index + 1) % media.length)
              }
              className="absolute flex-row items-center gap-1 px-3 py-1.5 rounded-full bottom-4 left-4 bg-black/50"
            >
              <Ionicons
                name={selectedMedia?.type === "video" ? "play-circle" : "images-outline"}
                size={14}
                color="#ffffff"
              />
              <Text className="text-xs font-semibold text-white">
                {media.length} · شاهد الوسائط
              </Text>
            </Pressable>
          )}
        </View>

        <View className="gap-3 px-5 pt-5">
          <Text className="text-xl font-bold text-left text-[#0F113C] dark:text-[#F3F4F6]">
            {property.title}
          </Text>
          <View className="flex-row items-center gap-1">
            <Ionicons
              name="location-outline"
              size={15}
              color={colors.secondaryText}
            />
            <Text className="flex-1 text-sm text-left text-[#6B7280] dark:text-[#A1A1AA]">
              {property.location.address ??
                `${property.location.city}، ${property.location.neighborhood}`}
            </Text>
          </View>

          <View className="flex-row items-center gap-2">
            <Text className="text-2xl font-bold text-[#10B981]">
              {property.price.toLocaleString("ar-EG")} جنيه
            </Text>
          </View>

          <Text className="mt-4 mb-1 text-lg font-bold text-left text-[#0F113C] dark:text-[#F3F4F6]">
            معلومات العقار
          </Text>

          <View className="overflow-hidden border border-[#E5E7EB] rounded-2xl dark:border-[#36384D]">
            {propertyInfo.map((item, index) => (
              <View
                key={item.label}
                className="flex-row items-center justify-between px-4 py-3.5"
                style={{
                  backgroundColor:
                    index % 2 === 0
                      ? colors.elevatedSurface
                      : colors.surface,
                }}
              >
                <View className="flex-row items-center gap-2">
                  <MaterialCommunityIcons
                    name={item.icon}
                    size={18}
                    color="#10B981"
                  />
                  <Text className="text-sm font-semibold text-left text-[#0F113C] dark:text-[#F3F4F6]">
                    {item.label}
                  </Text>
                </View>
                <Text className="text-sm text-[#374151] dark:text-[#D1D5DB]">{item.value}</Text>
              </View>
            ))}
          </View>

          {features.length > 0 && (
            <>
              <Text className="mt-4 mb-1 text-lg font-bold text-left text-[#0F113C] dark:text-[#F3F4F6]">
                مميزات العقار
              </Text>
              <View className="overflow-hidden border border-[#E5E7EB] rounded-2xl dark:border-[#36384D]">
                {chunkPairs(features).map((pair, rowIndex) => (
                  <View
                    key={pair.join("-")}
                    className="flex-row"
                    style={{
                      backgroundColor:
                        rowIndex % 2 === 0
                          ? colors.elevatedSurface
                          : colors.surface,
                    }}
                  >
                    {pair.map((feature) => (
                      <View
                        key={feature}
                        className="flex-row items-center justify-start flex-1 gap-2 px-2 py-3.5"
                      >
                        <Text className="text-sm font-medium text-[#374151] dark:text-[#D1D5DB]">
                          {feature}
                        </Text>
                        <Ionicons
                          name="checkmark-circle"
                          size={16}
                          color="#10B981"
                        />
                      </View>
                    ))}
                    {pair.length === 1 && <View className="flex-1" />}
                  </View>
                ))}
              </View>
            </>
          )}

          <Text className="mt-4 mb-1 text-lg font-bold text-left text-[#0F113C] dark:text-[#F3F4F6]">
            وصف العقار
          </Text>

          <Text
            className="text-sm leading-7 text-left text-[#374151] dark:text-[#D1D5DB]"
            numberOfLines={descriptionExpanded ? undefined : 2}
          >
            {property.description}
          </Text>
          <Pressable
            onPress={() => setDescriptionExpanded((previous) => !previous)}
            className="self-start"
          >
            <Text className="text-sm font-semibold underline text-[#10B981]">
              {descriptionExpanded ? "اقرأ أقل" : "اقرأ المزيد"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
      <View
        className="flex-row items-center justify-between w-full gap-2 px-4 pt-3 border-t border-[#E5E7EB] bg-[#F8F9FA] dark:bg-[#17192D] dark:border-[#36384D]"
        style={{ paddingBottom: insets.bottom + 12 }}
      >
        <Pressable
          onPress={() =>
            Linking.openURL(
              `https://wa.me/${whatsappNumber.replace(/\D/g, "")}`,
            )
          }
          disabled={!property.whatsapp && !property.phone}
          className="flex-row w-[50%] p-2 rounded-xl border border-green-800 items-center justify-center bg-green-400/30"
        >
          <FontAwesome name="whatsapp" size={18} color={colors.text} />
        </Pressable>

        <Pressable
          onPress={() => Linking.openURL(`tel:${phoneNumber}`)}
          disabled={!property.phone}
          className="flex-row w-[50%] p-2 rounded-xl border border-gray-500 items-center justify-center bg-blue-400/30"
        >
          <FontAwesome name="phone" size={18} color={colors.text} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
