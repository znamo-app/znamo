// Pictures bundled with the app; Metro turns an import into a source for Image.
declare module "*.webp" {
  const source: import("react-native").ImageSourcePropType;
  export default source;
}
