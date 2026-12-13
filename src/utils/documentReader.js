import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

export async function readPDF(file) {
  const buffer = await file.arrayBuffer();

  const pdf = await pdfjsLib.getDocument({
    data: new Uint8Array(buffer)
  }).promise;

  let fullText = "";

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();

    const pageText = content.items
      .map(item => item.str || "")
      .join(" ");

    fullText += `\nPage ${i}:\n${pageText}\n`;
  }

  if (!fullText.trim()) {
    throw new Error("No readable text found in this PDF.");
  }

  return fullText;
}

export async function readImage(file, onProgress) {
  const Tesseract = await import("tesseract.js");

  const result = await Tesseract.recognize(
    file,
    "eng+tam",
    {
      logger: (info) => {
        if (info.status === "recognizing text") {
          onProgress?.(Math.round(info.progress * 100));
        }
      }
    }
  );

  return result.data.text;
}

export async function readDocument(file, onProgress) {
  if (file.type === "application/pdf") {
    const text = await readPDF(file);
    return text;
  }

  if (file.type.startsWith("image/")) {
    return await readImage(file, onProgress);
  }

  throw new Error("Please upload a PDF or image.");
}