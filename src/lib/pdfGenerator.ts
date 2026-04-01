import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export interface TextOptions {
  x: number;
  y: number;
  fontSize: number;
  colorHex: string;
}

function hexToRgbPdf(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? rgb(
    parseInt(result[1], 16) / 255,
    parseInt(result[2], 16) / 255,
    parseInt(result[3], 16) / 255
  ) : rgb(0, 0, 0);
}

export async function generateBulkPdf(
  baseTemplateBytes: ArrayBuffer,
  names: string[],
  options: TextOptions,
  isImage: boolean,
  imageMimeType: string = 'image/png'
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  
  let embeddedImage;
  let existingPdfDoc;

  if (isImage) {
    if (imageMimeType === 'image/jpeg' || imageMimeType === 'image/jpg') {
      embeddedImage = await pdfDoc.embedJpg(baseTemplateBytes);
    } else {
      embeddedImage = await pdfDoc.embedPng(baseTemplateBytes);
    }
  } else {
    // We load the existing PDF. Since we need to duplicate it for each name, we keep it loaded
    existingPdfDoc = await PDFDocument.load(baseTemplateBytes);
  }

  for (const name of names) {
    let page;
    let width, height;

    if (isImage && embeddedImage) {
      width = embeddedImage.width;
      height = embeddedImage.height;
      page = pdfDoc.addPage([width, height]);
      page.drawImage(embeddedImage, {
        x: 0,
        y: 0,
        width,
        height,
      });
    } else if (existingPdfDoc) {
      const [copiedPage] = await pdfDoc.copyPages(existingPdfDoc, [0]);
      page = copiedPage;
      pdfDoc.addPage(page);
      const { width: pgWidth, height: pgHeight } = page.getSize();
      width = pgWidth;
      height = pgHeight;
    } else {
      continue;
    }

    const textWidth = helveticaFont.widthOfTextAtSize(name, options.fontSize);
    
    // Center text horizontally based on click x coordinate
    const textX = options.x - (textWidth / 2);
    // pdf-lib origin is bottom left. Y needs to be inverted from UI top-left origin.
    const textY = height - options.y - (options.fontSize / 2); 

    page.drawText(name, {
      x: Math.max(0, textX),
      y: Math.max(0, textY),
      size: options.fontSize,
      font: helveticaFont,
      color: hexToRgbPdf(options.colorHex),
    });

    const watermarkText = "Made with love by Aryan Agrawal";
    const watermarkSize = 10;
    const watermarkWidth = helveticaFont.widthOfTextAtSize(watermarkText, watermarkSize);
    page.drawText(watermarkText, {
      x: width - watermarkWidth - 20,
      y: 20,
      size: watermarkSize,
      font: helveticaFont,
      color: rgb(0.5, 0.5, 0.5),
    });
  }

  return await pdfDoc.save();
}
