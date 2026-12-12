import { inflateRawSync, inflateSync } from "zlib";

export const MAX_DOC_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export const MAX_EXTRACTED_CHARS = 30000;

const TEXT_EXTENSIONS = new Set([
  "txt",
  "md",
  "markdown",
  "json",
  "csv",
  "yaml",
  "yml",
  "rst",
]);

function normalizeText(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\u0000/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function decodeXmlEntities(xmlText: string): string {
  return xmlText
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

/**
 * Extracts plain text from a .docx ZIP archive's word/document.xml using Node's zlib.
 */
function extractDocxText(buffer: Buffer): string {
  // Locate End of Central Directory (PK\x05\x06) scanning backwards
  let eocdOffset = -1;
  const minOffset = Math.max(0, buffer.length - 65557);
  for (let i = buffer.length - 22; i >= minOffset; i--) {
    if (
      buffer[i] === 0x50 &&
      buffer[i + 1] === 0x4b &&
      buffer[i + 2] === 0x05 &&
      buffer[i + 3] === 0x06
    ) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error("Invalid DOCX archive (missing ZIP directory).");
  }

  const cdSize = buffer.readUInt32LE(eocdOffset + 12);
  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
  let cursor = cdOffset;
  const cdEnd = cdOffset + cdSize;

  let docXmlBuffer: Buffer | null = null;

  while (cursor + 46 <= cdEnd && cursor + 46 <= buffer.length) {
    if (
      buffer[cursor] !== 0x50 ||
      buffer[cursor + 1] !== 0x4b ||
      buffer[cursor + 2] !== 0x01 ||
      buffer[cursor + 3] !== 0x02
    ) {
      break;
    }

    const compressionMethod = buffer.readUInt16LE(cursor + 10);
    const compressedSize = buffer.readUInt32LE(cursor + 20);
    const fileNameLen = buffer.readUInt16LE(cursor + 28);
    const extraLen = buffer.readUInt16LE(cursor + 30);
    const commentLen = buffer.readUInt16LE(cursor + 32);
    const localHeaderOffset = buffer.readUInt32LE(cursor + 42);

    const entryName = buffer.toString("utf-8", cursor + 46, cursor + 46 + fileNameLen);

    if (entryName === "word/document.xml") {
      const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
      const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const compressedData = buffer.subarray(dataStart, dataStart + compressedSize);

      if (compressionMethod === 0) {
        docXmlBuffer = compressedData;
      } else if (compressionMethod === 8) {
        docXmlBuffer = inflateRawSync(compressedData);
      } else {
        throw new Error("Unsupported DOCX compression method.");
      }
      break;
    }

    cursor += 46 + fileNameLen + extraLen + commentLen;
  }

  if (!docXmlBuffer) {
    throw new Error("Could not find word/document.xml inside the DOCX file.");
  }

  const xml = docXmlBuffer.toString("utf-8");
  const withBreaks = xml
    .replace(/<w:tab\s*\/>/g, "\t")
    .replace(/<w:br\s*\/>/g, "\n")
    .replace(/<\/w:p>/g, "\n")
    .replace(/<\/w:tr>/g, "\n")
    .replace(/<\/w:tc>/g, "  ")
    .replace(/<[^>]+>/g, "");

  return normalizeText(decodeXmlEntities(withBreaks));
}

function decodePdfLiteralString(raw: string): string {
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "\\" && i + 1 < raw.length) {
      const next = raw[i + 1];
      if (next === "n") {
        out += "\n";
        i++;
      } else if (next === "r") {
        out += "\r";
        i++;
      } else if (next === "t") {
        out += "\t";
        i++;
      } else if (next === "b" || next === "f") {
        i++;
      } else if (next === "\\" || next === "(" || next === ")") {
        out += next;
        i++;
      } else if (next >= "0" && next <= "7") {
        const octMatch = raw.slice(i + 1, i + 4).match(/^[0-7]{1,3}/);
        if (octMatch) {
          out += String.fromCharCode(parseInt(octMatch[0], 8));
          i += octMatch[0].length;
        }
      } else {
        out += next;
        i++;
      }
    } else {
      out += ch;
    }
  }
  return out;
}

function extractTextFromPdfStream(streamText: string): string[] {
  const chunks: string[] = [];
  // Match BT ... ET text object blocks
  const btRegex = /BT[\s\S]*?ET/g;
  const blocks = streamText.match(btRegex) || [streamText];

  for (const block of blocks) {
    // Match (...) Tj or [(...)] TJ
    const literalRegex = /\(((?:\\.|[^\\()])*)\)\s*(?:Tj|'|")|\[((?:[^\[\]]|\((?:\\.|[^\\()])*\))*)\]\s*TJ/g;
    let match: RegExpExecArray | null;
    const blockParts: string[] = [];

    while ((match = literalRegex.exec(block)) !== null) {
      if (match[1] !== undefined) {
        blockParts.push(decodePdfLiteralString(match[1]));
      } else if (match[2] !== undefined) {
        const innerParens = /\(((?:\\.|[^\\()])*)\)/g;
        let innerMatch: RegExpExecArray | null;
        while ((innerMatch = innerParens.exec(match[2])) !== null) {
          blockParts.push(decodePdfLiteralString(innerMatch[1]));
        }
      }
    }

    if (blockParts.length > 0) {
      chunks.push(blockParts.join(" "));
    }
  }

  return chunks;
}

/**
 * Extracts readable text from uncompressed or FlateDecode PDF streams.
 */
function extractPdfText(buffer: Buffer): string {
  const rawLatin = buffer.toString("latin1");
  const collected: string[] = [];

  const streamRegex = /stream\r?\n([\s\S]*?)\r?\n?endstream/g;
  let match: RegExpExecArray | null;

  while ((match = streamRegex.exec(rawLatin)) !== null) {
    const headerSlice = rawLatin.slice(Math.max(0, match.index - 250), match.index);
    const isFlate = /\/FlateDecode\b/.test(headerSlice);
    const streamStart = match.index + match[0].indexOf(match[1]);
    const streamEnd = streamStart + match[1].length;
    const streamBytes = buffer.subarray(streamStart, streamEnd);

    let decodedContent = "";
    if (isFlate) {
      try {
        decodedContent = inflateSync(streamBytes).toString("latin1");
      } catch {
        // Skip streams that fail inflate
        continue;
      }
    } else {
      decodedContent = streamBytes.toString("latin1");
    }

    const extracted = extractTextFromPdfStream(decodedContent);
    if (extracted.length > 0) {
      collected.push(...extracted);
    }
  }

  if (collected.length === 0) {
    // Fallback for minimal PDFs without stream containers
    const fallback = extractTextFromPdfStream(rawLatin);
    collected.push(...fallback);
  }

  // Filter out non-printable gibberish if PDF uses custom font glyph tables
  const joined = normalizeText(
    collected
      .join("\n")
      .replace(/[^\x20-\x7E\n\t]/g, " ")
  );

  return joined;
}

/**
 * Parses an uploaded document buffer into UTF-8 text suitable for AI project context.
 */
export function extractProjectDocumentText(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): { text: string; truncated: boolean } {
  const ext = fileName.includes(".")
    ? fileName.split(".").pop()?.toLowerCase() || ""
    : "";

  let extracted = "";

  if (TEXT_EXTENSIONS.has(ext) || mimeType.startsWith("text/") || mimeType === "application/json") {
    extracted = normalizeText(buffer.toString("utf-8"));
  } else if (ext === "pdf" || mimeType === "application/pdf") {
    extracted = extractPdfText(buffer);
    if (!extracted || extracted.length < 10) {
      throw new Error(
        "Could not extract readable text from this PDF (it may be scanned or use custom font encoding). Try a Markdown/TXT/DOCX file or paste the project details in the text box."
      );
    }
  } else if (
    ext === "docx" ||
    mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    extracted = extractDocxText(buffer);
  } else {
    throw new Error(
      "Unsupported file format. Upload .md, .txt, .pdf, .docx, .json, .csv, or .yaml files."
    );
  }

  if (!extracted) {
    throw new Error("The uploaded document did not contain any readable text.");
  }

  const truncated = extracted.length > MAX_EXTRACTED_CHARS;
  const finalText = truncated
    ? `${extracted.slice(0, MAX_EXTRACTED_CHARS)}\n\n[Document truncated at ${MAX_EXTRACTED_CHARS} characters]`
    : extracted;

  return { text: finalText, truncated };
}
