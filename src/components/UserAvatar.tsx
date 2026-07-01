import React from 'react';
import {Image} from 'react-native';

export default function UserAvatar({
  uri,
  size = 56,
}: {
  uri?: string | null;
  size?: number;
}) {
  const validUri =
    uri && uri.trim() !== ''
      ? uri
      : 'https://static.vecteezy.com/system/resources/previews/026/434/409/non_2x/default-avatar-profile-icon-social-media-user-photo-vector.jpg';

  return (
    <Image
      source={{uri: validUri}}
      style={{width: size, height: size, borderRadius: size / 2}}
      resizeMode="cover"
    />
  );
}
