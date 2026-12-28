import { File } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { launchImageLibraryAsync } from "expo-image-picker";

// The desktop's size (its src/lib/avatar-picture.ts).
const PICTURE_SIZE = 512;

// Lets the person choose one of their pictures and crop it to a square. Null
// if they changed their mind. The address is a small copy in the app's cache,
// until the profile is saved: drawn again, so nothing else in the photo's file
// (where it was taken, for one) is kept. The system's own photo picker needs
// no permission. Throws if the picture can't be read.
export async function pickAvatarPicture(): Promise<string | null> {
  const { assets, canceled } = await launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], mediaTypes: "images" });
  if (canceled) return null;
  const { height, uri, width } = assets[0];
  // Square already where the crop screen keeps the shape; elsewhere, its middle.
  const side = Math.min(height, width);
  try {
    const square = { height: side, originX: Math.floor((width - side) / 2), originY: Math.floor((height - side) / 2), width: side };
    const drawn = await ImageManipulator.manipulate(uri).crop(square).resize({ height: PICTURE_SIZE, width: PICTURE_SIZE }).renderAsync();
    return (await drawn.saveAsync({ compress: 0.9, format: SaveFormat.WEBP })).uri;
  } finally {
    // The picker's full copy of the photo.
    const copy = new File(uri);
    if (uri.startsWith("file:") && copy.exists) copy.delete();
  }
}
