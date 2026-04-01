import { useState } from 'react';
import { Uploader } from './components/Uploader';
import { PreviewCanvas } from './components/PreviewCanvas';
import { parseNamesFromFile } from './lib/dataParser';
import { generateBulkPdf } from './lib/pdfGenerator';
import { generatePptx } from './lib/pptxGenerator';
import { Download, Loader2 } from 'lucide-react';

export default function App() {
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [templateUrl, setTemplateUrl] = useState<string>('');
  const [dataFile, setDataFile] = useState<File | null>(null);
  
  const [names, setNames] = useState<string[]>([]);
  
  const [position, setPosition] = useState<{x: number, y: number, widthPx: number, heightPx: number} | null>(null);
  const [fontSize, setFontSize] = useState<number>(48);
  const [colorHex, setColorHex] = useState<string>('#000000');
  
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const handleTemplateSelect = (file: File) => {
    setTemplateFile(file);
    const url = URL.createObjectURL(file);
    setTemplateUrl(url);
    // Reset position when new template is uploaded
    setPosition(null);
  };

  const handleDataSelect = async (file: File) => {
    setDataFile(file);
    try {
      const parsedNames = await parseNamesFromFile(file);
      setNames(parsedNames);
    } catch (error) {
      alert("Failed to parse the file. Please ensure it's a valid CSV or Excel file.");
      console.error(error);
    }
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    });
  };

  const handleGenerate = async (format: 'pdf' | 'pptx') => {
    if (!templateFile || names.length === 0 || !position) return;
    
    setIsGenerating(true);
    try {
      const templateBuffer = await templateFile.arrayBuffer();

      if (format === 'pdf') {
        const isImage = templateFile.type.startsWith('image/');
        
        const pdfBytes = await generateBulkPdf(templateBuffer, names, {
          x: position.x,
          y: position.y,
          fontSize,
          colorHex
        }, isImage, templateFile.type);
        
        const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "certificates.pdf";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // PPTX
        if (!templateFile.type.startsWith('image/')) {
          alert("PPTX generation currently requires an Image template (PNG/JPG). Please upload an image template.");
          setIsGenerating(false);
          return;
        }
        
        const dataUrl = await blobToBase64(templateFile);
        const pptxBlob = await generatePptx(dataUrl, names, {
          x: position.x,
          y: position.y,
          fontSize,
          colorHex,
          widthPx: position.widthPx,
          heightPx: position.heightPx
        });
        
        const link = document.createElement("a");
        link.href = URL.createObjectURL(pptxBlob);
        link.download = "certificates.pptx";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred during generation.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '3.5rem', marginBottom: '0.5rem' }}>
          Bulk <span className="text-gradient">Certificate</span> Generator
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem', maxWidth: '600px', margin: '0 auto' }}>
          Upload your template, define the name placement visually, and generate thousands of certificates instantly.
        </p>
      </div>

      <div className="grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="glass-panel fade-in">
            <h3>1. Upload Template</h3>
            <Uploader 
              onFileSelect={handleTemplateSelect} 
              accept={{ 'image/*': ['.png', '.jpg', '.jpeg'], 'application/pdf': ['.pdf'] }}
              label="Upload Certificate Design (Image/PDF)"
              selectedFile={templateFile}
            />
          </div>

          <div className="glass-panel fade-in" style={{ animationDelay: '0.1s' }}>
            <h3>2. Upload Names List</h3>
            <Uploader 
              onFileSelect={handleDataSelect} 
              accept={{ 'text/csv': ['.csv'], 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'], 'application/vnd.ms-excel': ['.xls'] }}
              label="Upload Spreadsheet (CSV/Excel)"
              selectedFile={dataFile}
            />
            {names.length > 0 && (
              <p style={{ marginTop: '1rem', color: '#10b981', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.2rem' }}>✓</span> Loaded {names.length} names successfully
              </p>
            )}
          </div>

          <div className="glass-panel fade-in" style={{ animationDelay: '0.2s' }}>
            <h3>3. Typography Options</h3>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label>Font Size (px)</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={fontSize} 
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  min="10"
                  max="200"
                />
              </div>
              <div className="form-group">
                <label>Text Color</label>
                <input 
                  type="color" 
                  className="form-control" 
                  value={colorHex} 
                  onChange={(e) => setColorHex(e.target.value)}
                  style={{ padding: 0, height: '48px', width: '100%' }}
                />
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <PreviewCanvas 
            templateUrl={templateUrl}
            position={position}
            setPosition={setPosition}
            fontSize={fontSize}
            color={colorHex}
            sampleText={names.length > 0 ? names[0] : "Your Name Here"}
          />

          <div className="glass-panel fade-in" style={{ animationDelay: '0.3s' }}>
            <h3>4. Generate & Export</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.875rem', lineHeight: '1.6' }}>
              Generate a single PDF or PPTX file containing all your certificates as separate pages/slides.
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button 
                className="btn" 
                onClick={() => handleGenerate('pdf')}
                disabled={!templateFile || names.length === 0 || !position || !!isGenerating}
                style={{ flex: 1, padding: '1rem' }}
              >
                {isGenerating ? <Loader2 className="animate-spin" /> : <Download />}
                Export as PDF
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={() => handleGenerate('pptx')}
                disabled={!templateFile || names.length === 0 || !position || !!isGenerating}
                style={{ flex: 1, padding: '1rem' }}
              >
                {isGenerating ? <Loader2 className="animate-spin" /> : <Download />}
                Export as PPTX
              </button>
            </div>
          </div>
        </div>
      </div>

      <footer style={{ textAlign: 'center', marginTop: '4rem', padding: '2rem 0', color: 'rgba(255,255,255,0.5)', borderTop: '1px solid var(--glass-border)' }}>
        <p style={{ margin: 0, fontSize: '0.9rem' }}>Made with ❤️ by Aryan Agrawal</p>
      </footer>
    </div>
  );
}
