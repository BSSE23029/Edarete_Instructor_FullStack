// Picks one photo from the gallery.
// Used by: StudentWorkScreen.
import { useState } from 'react';
import { pickImage } from '../../ui/web';

// ---------- usePhotoPicker: pick one photo from the gallery ----------
//
//   const photo = usePhotoPicker(picked => savePhoto(picked));
//   <Button onPress={photo.pick} />  {photo.error ? <Text>{photo.error}</Text> : null}
//
// The user cancelled -> nothing happens; a photo -> onPicked({ uri, fileName, file }).
export function usePhotoPicker(onPicked) {
  const [error, setError] = useState(null);

  async function pick() {
    setError(null);
    const picked = await pickImage(); // null: the user backed out
    if (picked) {
      // `file` is the browser's File, so the photo can be uploaded
      onPicked(picked);
    }
  }

  return { pick: pick, error: error };
}
