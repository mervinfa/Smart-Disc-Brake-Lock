import { useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "expo-router";
import { Check, Circle, Shield, UserPlus } from "lucide-react-native";
import { colors } from "@smart-disc-lock/shared";
import { getSupabaseClient } from "@/lib/supabase";
import { passwordRequirements, registerSchema, type RegisterInput } from "../schemas";

export function RegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", email: "", password: "" },
  });

  const passwordValue = watch("password");

  async function onSubmit(values: RegisterInput): Promise<void> {
    setServerError(null);
    setInfoMessage(null);

    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      setServerError("Periksa kembali data pendaftaran.");
      return;
    }

    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          data: {
            full_name: parsed.data.fullName,
          },
        },
      });

      if (error) {
        setServerError("Pendaftaran gagal. Pastikan email belum terdaftar dan coba lagi.");
        return;
      }

      if (data.session) {
        router.replace("/(tabs)");
        return;
      }

      setInfoMessage("Akun berhasil dibuat. Silakan masuk dengan email dan kata sandi Anda.");
    } catch {
      setServerError("Tidak dapat terhubung ke server autentikasi.");
    }
  }

  return (
    <View className="flex-1 justify-center bg-zinc-950 px-6">
      <View className="mb-8 items-center">
        <View className="mb-4 h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500">
          <Shield size={28} color={colors.zinc[950]} strokeWidth={2} />
        </View>
        <Text className="font-sans-bold text-2xl text-zinc-100">Buat Akun Baru</Text>
        <Text className="mt-1 font-sans text-sm text-zinc-400">
          Pantau Smart Disc Lock dari Android
        </Text>
      </View>

      <View className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
        {serverError ? (
          <View className="mb-4 rounded-xl border border-rose-500/40 bg-rose-600/15 p-3">
            <Text className="font-sans text-sm text-rose-400">{serverError}</Text>
          </View>
        ) : null}

        {infoMessage ? (
          <View className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3">
            <Text className="font-sans text-sm text-emerald-400">{infoMessage}</Text>
          </View>
        ) : null}

        <View className="mb-4">
          <Text className="mb-1.5 font-sans-medium text-sm text-zinc-400">Nama Lengkap</Text>
          <Controller
            control={control}
            name="fullName"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                className="min-h-[44px] rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 font-sans text-base text-zinc-100"
                placeholder="Nama lengkap Anda"
                placeholderTextColor={colors.zinc[500]}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />
          {errors.fullName ? (
            <Text className="mt-1 font-sans text-xs text-rose-400">
              {errors.fullName.message}
            </Text>
          ) : null}
        </View>

        <View className="mb-4">
          <Text className="mb-1.5 font-sans-medium text-sm text-zinc-400">Email</Text>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                className="min-h-[44px] rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 font-sans text-base text-zinc-100"
                placeholder="nama@email.com"
                placeholderTextColor={colors.zinc[500]}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />
          {errors.email ? (
            <Text className="mt-1 font-sans text-xs text-rose-400">{errors.email.message}</Text>
          ) : null}
        </View>

        <View className="mb-5">
          <Text className="mb-1.5 font-sans-medium text-sm text-zinc-400">Kata Sandi</Text>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                className="min-h-[44px] rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 font-sans text-base text-zinc-100"
                placeholder="Minimal 8 karakter"
                placeholderTextColor={colors.zinc[500]}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="password-new"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />
          {errors.password ? (
            <Text className="mt-1 font-sans text-xs text-rose-400">
              {errors.password.message}
            </Text>
          ) : null}

          <View className="mt-2.5 gap-1">
            {passwordRequirements.map((req) => {
              const met = req.test(passwordValue);
              return (
                <View key={req.id} className="flex-row items-center">
                  {met ? (
                    <Check size={13} color={colors.emerald[400]} strokeWidth={2} />
                  ) : (
                    <Circle size={13} color={colors.zinc[500]} strokeWidth={2} />
                  )}
                  <Text
                    className={`ml-1.5 font-sans text-xs ${
                      met ? "text-emerald-400" : "text-zinc-500"
                    }`}
                  >
                    {req.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <Pressable
          onPress={() => {
            void handleSubmit(onSubmit)();
          }}
          disabled={isSubmitting}
          className="min-h-[48px] flex-row items-center justify-center rounded-xl bg-emerald-500 px-4 active:opacity-90 disabled:opacity-60"
        >
          {isSubmitting ? (
            <ActivityIndicator color={colors.zinc[950]} />
          ) : (
            <>
              <UserPlus size={18} color={colors.zinc[950]} strokeWidth={2} />
              <Text className="ml-2 font-sans-bold text-base text-zinc-950">Daftar</Text>
            </>
          )}
        </Pressable>

        <View className="mt-5 flex-row items-center justify-center">
          <Text className="font-sans text-sm text-zinc-400">Sudah punya akun? </Text>
          <Link href="/(auth)/login" asChild>
            <Pressable className="min-h-[44px] justify-center px-1">
              <Text className="font-sans-semibold text-sm text-emerald-400">Masuk</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </View>
  );
}
