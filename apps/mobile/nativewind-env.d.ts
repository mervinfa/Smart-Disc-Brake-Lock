/// <reference types="nativewind/types" />

// Augmentasi eksplisit agar typecheck monorepo tetap menemukan prop className NativeWind
// meskipun react-native-css-interop tidak ter-hoist ke root node_modules.
declare module "react-native" {
  interface ViewProps {
    className?: string;
  }
  interface TextProps {
    className?: string;
  }
  interface TextInputProps {
    className?: string;
    placeholderClassName?: string;
  }
  interface ScrollViewProps {
    className?: string;
    contentContainerClassName?: string;
  }
  interface PressableProps {
    className?: string;
  }
  interface FlatListProps<ItemT> {
    className?: string;
    contentContainerClassName?: string;
  }
  interface TouchableWithoutFeedbackProps {
    className?: string;
  }
  interface ImagePropsBase {
    className?: string;
  }
}

declare module "react-native-safe-area-context" {
  interface NativeSafeAreaViewProps {
    className?: string;
  }
}

export {};
