const path=require('node:path')
const {getDefaultConfig}=require('expo/metro-config')
const config=getDefaultConfig(__dirname)
// npm may place the SDK's file system package under expo instead of the project root.
config.resolver.extraNodeModules={
  ...config.resolver.extraNodeModules,
  'expo-asset':path.dirname(require.resolve('expo-asset/package.json',{
    paths:[path.dirname(require.resolve('expo/package.json'))]
  })),
  'expo-file-system':path.dirname(require.resolve('expo-file-system/package.json',{
    paths:[path.dirname(require.resolve('expo/package.json'))]
  }))
}
module.exports=config
