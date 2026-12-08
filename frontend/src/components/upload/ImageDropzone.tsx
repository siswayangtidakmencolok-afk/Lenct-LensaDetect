import React, { useRef, useState, type DragEvent, type ChangeEvent } from 'react';
import { UploadCloud, Image as ImageIcon, X } from 'lucide-react';
import { useAnalysis } from '../../context/AnalysisContext';

interface ImageDropzoneProps {
  error?: string;
}

export const ImageDropzone: React.FC<ImageDropzoneProps> = ({ error }) => {
  const { uploadedImages, addImages, removeImage, clearImages } = useAnalysis();
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files).filter((file) => file.type.startsWith('image/'));
      if (files.length > 0) {
        addImages(files);
      }
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files).filter((file) => file.type.startsWith('image/'));
      if (files.length > 0) {
        addImages(files);
      }
      e.target.value = '';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Drop Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: `2px dashed ${isDragging ? 'var(--color-forest)' : error ? '#A63D24' : 'var(--color-line)'}`,
          backgroundColor: isDragging ? 'var(--color-forest-surface)' : '#FFFFFF',
          borderRadius: '6px',
          padding: '28px 20px',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'all 150ms ease',
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            backgroundColor: '#ECF6EE',
            color: 'var(--color-forest)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 10px auto',
            border: '1px solid var(--color-line)',
          }}
        >
          <UploadCloud size={20} />
        </div>

        <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-ink)', marginBottom: '3px' }}>
          Select or drag chili images here
        </div>
        <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>
          Multiple image selection supported (JPEG, PNG, WebP). The backend classifies each image independently.
        </div>
      </div>

      {error && (
        <span style={{ fontSize: '12px', color: '#A63D24', fontWeight: 500 }}>
          {error}
        </span>
      )}

      {/* Selected Previews Header */}
      {uploadedImages.length > 0 && (
        <div style={{ marginTop: '8px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-ink)' }}>
                Selected Images
              </span>
              <span
                style={{
                  fontSize: '11px',
                  backgroundColor: '#E6F0E8',
                  color: 'var(--color-forest)',
                  fontWeight: 600,
                  padding: '1px 7px',
                  borderRadius: '3px',
                  border: '1px solid #C1C8C1',
                }}
              >
                {uploadedImages.length} {uploadedImages.length === 1 ? 'file' : 'files'}
              </span>
            </div>

            <button
              type="button"
              onClick={clearImages}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '11.5px',
                color: 'var(--color-muted)',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Clear all
            </button>
          </div>

          {/* Grid of Preview Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
              gap: '12px',
            }}
          >
            {uploadedImages.map((img) => (
              <div
                key={img.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--color-line)',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: 'var(--shadow-subtle)',
                }}
              >
                <div
                  style={{
                    height: '110px',
                    backgroundColor: '#ECF6EE',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={img.previewUrl}
                    alt={img.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </div>

                <div style={{ padding: '8px 10px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <span
                    title={img.name}
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 600,
                      color: 'var(--color-ink)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {img.name}
                  </span>
                  <span style={{ fontSize: '10.5px', color: 'var(--color-muted)', marginTop: '2px' }}>
                    {formatFileSize(img.size)}
                  </span>
                </div>

                {/* Remove button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeImage(img.id);
                  }}
                  title="Remove image"
                  aria-label={`Remove ${img.name}`}
                  style={{
                    position: 'absolute',
                    top: '5px',
                    right: '5px',
                    backgroundColor: 'rgba(37, 43, 39, 0.75)',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '50%',
                    width: '22px',
                    height: '22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'background-color 120ms ease',
                  }}
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {uploadedImages.length === 0 && (
        <div
          style={{
            fontSize: '11.5px',
            color: 'var(--color-muted)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <ImageIcon size={13} color="var(--color-sage)" />
          <span>At least one chili image is required to run batch analysis.</span>
        </div>
      )}
    </div>
  );
};
