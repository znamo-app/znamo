import type { ReactNode } from "react";
import { View, type ViewProps } from "react-native";

import { createStyles } from "@/theme/create-styles";
import { radius, space, useIsTablet } from "@/theme/theme";

import { PictureFill } from "./picture";

// The top of a channel's page, for Screen's `banner`: a wide picture from edge
// to edge, and a round one over its lower edge, like a video channel's.
//
//   <Banner uri={…}><BannerLeave>…</BannerLeave></Banner>
//   <BannerRow>
//     <BannerAvatar><Avatar size="lg">…</Avatar></BannerAvatar>
//     …
//   </BannerRow>
// How far the round picture reaches into the banner, and Screen's own gap
// between the two.
const OVERLAP = 32;
const WIDE_OVERLAP = 44;

const useStyles = createStyles(({ colors }) => ({
  root: { height: 132, overflow: "hidden", backgroundColor: colors.brandCornflower },
  tall: { height: 210 },
  leave: { position: "absolute", top: space[4], left: space[4], borderRadius: radius.full, backgroundColor: colors.sidebar },
  row: { flexDirection: "row", alignItems: "flex-end", gap: space[3], marginTop: -OVERLAP - space[4] },
  wide: { gap: space[5], marginTop: -WIDE_OVERLAP - space[6] },
  // The paper around it, as if cut out of the banner.
  avatar: { padding: space[1], borderRadius: radius.full, backgroundColor: colors.sidebar },
}));

// Without a picture, a plain colour.
export function Banner({ children, uri }: { children?: ReactNode; uri: string | null }) {
  const styles = useStyles();
  return (
    <View style={[styles.root, useIsTablet() && styles.tall]}>
      {uri && <PictureFill uri={uri} />}
      {children}
    </View>
  );
}

// The way out of the page, readable on any picture.
export function BannerLeave({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return <View style={[styles.leave, useIsTablet() && { left: space[8] }]}>{children}</View>;
}

// The round picture, and beside it, under the banner, the rest.
export function BannerRow({ style, ...props }: ViewProps) {
  const styles = useStyles();
  return <View style={[styles.row, useIsTablet() && styles.wide, style]} {...props} />;
}

export function BannerAvatar({ children }: { children: ReactNode }) {
  return <View style={useStyles().avatar}>{children}</View>;
}
