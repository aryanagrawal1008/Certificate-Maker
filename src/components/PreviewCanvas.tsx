import React, { useRef, useEffect, useState } from 'react';

interface PreviewCanvasProps {
  templateUrl: string;
  position: { x: number; y: number } | null;
  setPosition: (pos: { x: number; y: number, widthPx: number, heightPx: number }) => void;
  fontSize: number;
  color: string;
  sampleText: string;
}

export function PreviewCanvas({ templateUrl, position, setPosition, fontSize, color, sampleText }: PreviewCanvasProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [imgSize, setImgSize] = useState({ naturalWidth: 0, naturalHeight: 0 });

  useEffect(() => {
    if (imgRef.current) {
      // Re-evaluate if img src changes
    }
  }, [templateUrl]);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    setImgSize({
      naturalWidth: target.naturalWidth,
      naturalHeight: target.naturalHeight
    });
    // Default position to center if not set
    if (!position || position.x === 0) {
      setPosition({
        x: target.naturalWidth / 2,
        y: target.naturalHeight / 2,
        widthPx: target.naturalWidth,
        heightPx: target.naturalHeight
      });
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imgRef.current) return;
    
    const bounds = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - bounds.left;
    const clickY = e.clientY - bounds.top;

    const scaleX = imgSize.naturalWidth / bounds.width;
    const scaleY = imgSize.naturalHeight / bounds.height;

    const realX = clickX * scaleX;
    const realY = clickY * scaleY;

    setPosition({
      x: realX,
      y: realY,
      widthPx: imgSize.naturalWidth,
      heightPx: imgSize.naturalHeight
    });
  };

  if (!templateUrl) return null;

  // Calculate rendering styles based on natural scale vs display scale
  const getRenderStyle = () => {
    if (!position || !imgRef.current) return {};
    const bounds = imgRef.current.getBoundingClientRect();
    const scaleX = bounds.width / imgSize.naturalWidth;
    const scaleY = bounds.height / imgSize.naturalHeight;

    const displayX = position.x * scaleX;
    const displayY = position.y * scaleY;
    const displayFontSize = fontSize * scaleY * 1.5; // Visual scaling approximate

    return {
      position: 'absolute' as const,
      left: `${displayX}px`,
      top: `${displayY}px`,
      transform: 'translate(-50%, -50%)', // Center align in preview
      color: color,
      fontSize: `${displayFontSize}px`,
      fontWeight: 'bold',
      pointerEvents: 'none' as const,
      whiteSpace: 'nowrap' as const,
      fontFamily: 'Helvetica, Arial, sans-serif'
    };
  };

  return (
    <div className="glass-panel fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
      <h3 style={{ margin: 0, width: '100%' }}>Preview & Position</h3>
      <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.875rem', width: '100%' }}>Click anywhere on the image to set the name placement.</p>
      
      <div 
        style={{ position: 'relative', display: 'inline-block', cursor: 'crosshair', maxWidth: '100%' }}
        onClick={handleCanvasClick}
      >
        <img 
          ref={imgRef}
          src={templateUrl} 
          alt="Certificate Template" 
          onLoad={handleImageLoad}
          style={{ maxWidth: '100%', borderRadius: '8px', border: '1px solid var(--glass-border)' }}
        />
        {position && imgRef.current && (
          <div style={getRenderStyle()}>
            {sampleText}
          </div>
        )}
      </div>
    </div>
  );
}
