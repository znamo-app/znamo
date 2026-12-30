import BookOpen from "lucide-react-native/icons/book-open";
import Library from "lucide-react-native/icons/library";
import { View } from "react-native";

import { createStyles } from "@/theme/create-styles";
import { radius, space, useTheme } from "@/theme/theme";

import { Icon } from "./icon";
import { PictureImage } from "./picture";
import { TextStyleProvider } from "./text";

// What a row or card is about, at its start: a course is one card with an open
// book, a program a stack of cards with books on a shelf, or its own picture.
// Decoration: the words beside it say which it is too.
//
//   <Cover kind="course" />
//   <Cover kind="program" pictureUri={…} />
const WIDTH = 56;
const HEIGHT = 42;

const useStyles = createStyles(({ colors }) => ({
  root: { alignItems: "center", gap: space[0.5] },
  card: { width: WIDTH, height: HEIGHT, borderRadius: radius.md, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  course: { backgroundColor: colors.brandSage },
  program: { backgroundColor: colors.brandApricot },
  // The cards behind, only their upper edges showing.
  behind: { height: 3, borderTopLeftRadius: 3, borderTopRightRadius: 3, backgroundColor: colors.brandApricot },
  last: { width: WIDTH - 20, opacity: 0.5 },
  middle: { width: WIDTH - 10, opacity: 0.75 },
}));

export function Cover({ kind, pictureUri }: { kind: "course" | "program"; pictureUri?: string }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.root}>
      {kind === "program" && (
        <>
          <View style={[styles.behind, styles.last]} />
          <View style={[styles.behind, styles.middle]} />
        </>
      )}
      <View style={[styles.card, styles[kind]]}>
        <TextStyleProvider value={{ color: colors.brandForest }}>
          {pictureUri ? <PictureImage maxHeight={HEIGHT} uri={pictureUri} /> : <Icon as={kind === "program" ? Library : BookOpen} />}
        </TextStyleProvider>
      </View>
    </View>
  );
}
