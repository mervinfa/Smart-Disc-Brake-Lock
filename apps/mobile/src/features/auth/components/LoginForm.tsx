import { useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "expo-router";
import { Lock, Shield } from "lucide-react-native";
import { colors } from "@smart-disc-lock/shared";
import { getSupabaseClient } from "@/lib/supabase";
import { loginSchema, type LoginInput } from "../schemas";

export function LoginForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginInput): Promise<void> {
    setServerError(null);
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      setServerError("Periksa kembali email dan kata sandi.");
      return;
    }

    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (error) {
        setServerError("Email atau kata sandi salah. Silakan coba lagi.");
        return;
      }

      router.replace("/(tabs)");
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
        <Text className="font-sans-bold text-2xl text-zinc-100">Smart Disc Lock</Text>
        <Text className="mt-1 font-sans text-sm text-zinc-400">
          Dekkson IoT Monitor
        </Text>
      </View>

      <View className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
        <Text className="mb-4 font-sans-semibold text-lg text-zinc-100">Masuk ke Akun</Text>

        {serverError ? (
          <View className="mb-4 rounded-xl border border-rose-500/40 bg-rose-600/15 p-3">
            <Text className="font-sans text-sm text-rose-400">{serverError}</Text>
          </View>
        ) : null}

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
                autoComplete="password"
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
              <Lock size={18} color={colors.zinc[950]} strokeWidth={2} />
              <Text className="ml-2 font-sans-bold text-base text-zinc-950">Masuk</Text>
            </>
          )}
        </Pressable>

        <View className="mt-5 flex-row items-center justify-center">
          <Text className="font-sans text-sm text-zinc-400">Belum punya akun? </Text>
          <Link href="/(auth)/register" asChild>
            <Pressable className="min-h-[44px] justify-center px-1">
              <Text className="font-sans-semibold text-sm text-emerald-400">Daftar</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </View>
  );
}
