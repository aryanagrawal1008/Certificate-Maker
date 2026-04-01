import pptxgen from "pptxgenjs";

// Note: pptxgenjs requires a base64 string or an absolute URL for images.
export async function generatePptx(
  templateDataUrl: string, 
  names: string[],
  options: {
    x: number; 
    y: number;
    fontSize: number;
    colorHex: string;
    widthPx: number;
    heightPx: number;
  }
): Promise<Blob> {
  const pptx = new pptxgen();
  
  // Convert standard web pixels (approx 96 DPI) to inches for PPTX layout
  const pxToInches = (px: number) => px / 96;
  const wInches = pxToInches(options.widthPx);
  const hInches = pxToInches(options.heightPx);

  // Set PPTX layout size to match the image precisely
  pptx.defineLayout({ name: 'CUSTOM', width: wInches, height: hInches });
  pptx.layout = 'CUSTOM';
  
  // Create slides for each name
  for (const name of names) {
    const slide = pptx.addSlide();
    
    // Set background
    slide.background = { data: templateDataUrl };
    
    const yInches = pxToInches(options.y);
    
    // We make a full width text box to natively center text via align: "center".
    slide.addText(name, {
      x: 0,
      y: yInches - (pxToInches(options.fontSize)/2) - 0.2, // fine adjustment for baseline diffs
      w: wInches,
      h: pxToInches(options.fontSize) * 1.5,
      fontSize: options.fontSize * 0.75, // pt conversion
      color: options.colorHex.replace('#', ''),
      align: "center",
      bold: true,
      fontFace: "Helvetica",
    });

    // Add watermark
    slide.addText("Made with love by Aryan Agrawal", {
      x: wInches - 3.0,
      y: hInches - 0.4,
      w: 2.8,
      h: 0.3,
      fontSize: 10,
      color: "888888",
      align: "right",
      fontFace: "Helvetica",
    });
  }

  const blob = await pptx.write({ outputType: "blob" }) as Blob;
  return blob;
}
