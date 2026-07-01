import RNFS from 'react-native-fs';

export async function copyImageToAppDir(pickedUri: string): Promise<string> {
  const fileName = pickedUri.split('/').pop() || `image_${Date.now()}.jpg`;
  const newPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;
  await RNFS.copyFile(pickedUri, newPath);
  return `file://${newPath}`;
}

export default {};
