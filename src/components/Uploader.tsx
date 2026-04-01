import React, { useCallback } from 'react';
import { useDropzone, type Accept } from 'react-dropzone';
import { UploadCloud, File as FileIcon } from 'lucide-react';

interface UploaderProps {
  onFileSelect: (file: File) => void;
  accept?: Accept;
  label: string;
  selectedFile: File | null;
}

export function Uploader({ onFileSelect, accept, label, selectedFile }: UploaderProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept,
    maxFiles: 1
  });

  return (
    <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
      <input {...getInputProps()} />
      {selectedFile ? (
        <>
          <FileIcon className="dropzone-icon" />
          <p className="text-gradient" style={{ margin: 0, fontWeight: 600 }}>{selectedFile.name}</p>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>Click or drag to replace</p>
        </>
      ) : (
        <>
          <UploadCloud className="dropzone-icon" />
          <p style={{ margin: 0, fontWeight: 500 }}>{label}</p>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>Drag & drop or click to browse</p>
        </>
      )}
    </div>
  );
}
