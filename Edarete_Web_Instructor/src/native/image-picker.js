// react-native-image-picker for the browser: launchImageLibrary opens the computer's file
// chooser (images only) and answers in the phone library's shape:
//   { didCancel: true }                                   the user closed the chooser
//   { assets: [{ uri, fileName, type, fileSize, file }] } a photo was picked
// `file` is the browser's File, which FormData can upload (see hooks usePhotoPicker).
export function launchImageLibrary(options = {}) {
  return new Promise(resolve => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = options.mediaType === 'video' ? 'video/*' : 'image/*';
    input.multiple = (options.selectionLimit || 1) !== 1;
    input.style.display = 'none';
    document.body.appendChild(input);
    const done = result => {
      input.remove();
      resolve(result);
    };
    input.addEventListener('cancel', () => done({ didCancel: true }));
    input.addEventListener('change', () => {
      const files = [...(input.files || [])];
      if (!files.length) {
        done({ didCancel: true });
        return;
      }
      done({
        assets: files.map(file => ({
          uri: URL.createObjectURL(file),
          fileName: file.name,
          type: file.type,
          fileSize: file.size,
          file,
        })),
      });
    });
    input.click();
  });
}
