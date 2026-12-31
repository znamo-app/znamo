import type { ChannelLook } from "@znamo/brand/channel-look";
import type { ReactNode } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

import { createStyles } from "@/theme/create-styles";
import { radius, space, useIsTablet } from "@/theme/theme";

// The top of a channel's page, for Screen's `banner`: a wide picture from edge
// to edge, and a round one over its lower edge, like a video channel's.
//
//   <Banner><PictureFill uri={…} /><BannerLeave>…</BannerLeave></Banner>
//   <Banner><BannerShapes look={channelLook(id)} /></Banner>  (no picture of its own)
//   <BannerRow>
//     <BannerAvatar><Avatar size="lg">…</Avatar></BannerAvatar>
//     …
//   </BannerRow>
// How far the round picture reaches into the banner, and Screen's own gap
// between the two.
const OVERLAP = 32;
const WIDE_OVERLAP = 44;

const useStyles = createStyles(({ colors }) => ({
  root: { height: 132, overflow: "hidden", backgroundColor: colors.muted },
  tall: { height: 210 },
  leave: { position: "absolute", top: space[4], left: space[4], borderRadius: radius.full, backgroundColor: colors.sidebar },
  row: { flexDirection: "row", alignItems: "flex-end", gap: space[3], marginTop: -OVERLAP - space[4] },
  wide: { gap: space[5], marginTop: -WIDE_OVERLAP - space[6] },
  // The paper around it, as if cut out of the banner.
  avatar: { padding: space[1], borderRadius: radius.full, backgroundColor: colors.sidebar },
}));

export function Banner({ children }: { children?: ReactNode }) {
  const styles = useStyles();
  return <View style={[styles.root, useIsTablet() && styles.tall]}>{children}</View>;
}

// One of the logo's shapes, twice, on its colour: a big one the banner cuts
// off and a smaller one, away from the way out and the round picture.
const SHAPES = [
  { cx: 306, cy: 66, r: 62 },
  { cx: 196, cy: 34, r: 20 },
];

export function BannerShapes({ look: { background, color, shape } }: { look: ChannelLook }) {
  return (
    <Svg preserveAspectRatio="xMidYMid slice" style={[StyleSheet.absoluteFill, { backgroundColor: background }]} viewBox="0 0 380 100">
      {SHAPES.map(({ cx, cy, r }) =>
        // In the logo's proportions.
        shape === "circle" ? (
          <Circle cx={cx} cy={cy} fill={color} key={r} r={r} />
        ) : shape === "triangle" ? (
          <Path d={`M${cx} ${cy - r}l${r} ${r * 2}h${-r * 2}Z`} fill={color} key={r} />
        ) : shape === "square" ? (
          <Rect fill={color} height={r * 2} key={r} rx={r / 2} width={r * 2} x={cx - r} y={cy - r} />
        ) : (
          <Circle cx={cx} cy={cy} fill="none" key={r} r={r * 0.72} stroke={color} strokeWidth={r * 0.56} />
        ),
      )}
    </Svg>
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
