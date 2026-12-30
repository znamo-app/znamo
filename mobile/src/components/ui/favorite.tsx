import Star from "lucide-react-native/icons/star";

import { useTheme } from "@/theme/theme";

import { Button } from "./button";

// A favorite's star: on its row, and as the button on its page that adds or
// removes it.

export function FavoriteMark({ label }: { label: string }) {
  const { colors } = useTheme();
  return <Star accessibilityLabel={label} accessibilityRole="image" accessible color={colors.brandApricot} fill={colors.brandApricot} size={16} />;
}

export function FavoriteToggle({ favorite, label, onPress }: { favorite: boolean; label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Button accessibilityLabel={label} accessibilityState={{ selected: favorite }} onPress={onPress} shape="circle" size="icon" variant="ghost">
      <Star color={favorite ? colors.brandApricot : colors.mutedForeground} fill={favorite ? colors.brandApricot : "none"} size={24} />
    </Button>
  );
}
