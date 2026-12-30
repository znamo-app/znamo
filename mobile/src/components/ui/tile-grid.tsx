import { Children, type ReactNode } from "react";
import { useWindowDimensions, View } from "react-native";

import { space } from "@/theme/theme";

// Cards side by side on a tablet, all the same width: two to a row, three when
// it's sideways.
const SIDEWAYS_WIDTH = 1000;

export function TileGrid({ children }: { children: ReactNode }) {
  const columns = useWindowDimensions().width >= SIDEWAYS_WIDTH ? 3 : 2;
  const items = Children.toArray(children);
  const rows = Array.from({ length: Math.ceil(items.length / columns) }, (_, row) => items.slice(row * columns, (row + 1) * columns));
  return (
    <View style={{ gap: space[4] }}>
      {rows.map((row, index) => (
        <View key={index} style={{ flexDirection: "row", gap: space[4] }}>
          {Array.from({ length: columns }, (_, column) => (
            <View key={column} style={{ flex: 1, minWidth: 0 }}>
              {row[column]}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
