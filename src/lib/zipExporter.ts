import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export async function downloadZip(files: { name: string; data: Uint8Array }[], zipName: string = 'certificates.zip') {
  const zip = new JSZip();

  files.forEach((file) => {
    zip.file(file.name, file.data);
  });

  const blob = await zip.generateAsync({ type: 'blob' });
  saveAs(blob, zipName);
}
