// Files Metro bundles as assets: importing one gives its asset number.
declare module "*.ttf" {
  const asset: number;
  export default asset;
}
