function chunkNotes(text: string, maxChars = 1200): string[] {
  const paragraphs = text
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let buffer = "";

  function flush() {
    if (buffer.trim()) {
      chunks.push(buffer.trim());
      buffer = "";
    }
  }

  for (const para of paragraphs) {
    if ((buffer + "\n\n" + para).length <= maxChars) {
      buffer += (buffer ? "\n\n" : "") + para;
    } else {
      flush();

      // Paragraph too large → sentence split
      if (para.length > maxChars) {
        const sentences = para.split(/(?<=[.!?])\s+/);
        for (const sentence of sentences) {
          if ((buffer + " " + sentence).length > maxChars) {
            flush();
          }
          buffer += (buffer ? " " : "") + sentence;
        }
        flush();
      } else {
        buffer = para;
      }
    }
  }

  flush();
  return chunks;
}

export function chunkMarkdown(markdown: string, maxChars = 1500): string[] {
  const lines = markdown.split("\n");

  // Track heading hierarchy
  const headingPath: string[] = [];
  const chunks: string[] = [];
  let inCodeBlock = false;
  let currentParagraph: string[] = [];

  function getHeadingLevel(line: string): number | null {
    const match = line.match(/^(#{1,6})\s+(.*)/);
    return match?.[1]?.length ?? null;
  }

  function updateHeadingPath(level: number, text: string) {
    // Update the heading path at the appropriate level
    headingPath[level - 1] = `${"#".repeat(level)} ${text}`;
    // Remove deeper levels
    headingPath.splice(level);
  }

  function flushParagraph() {
    if (currentParagraph.length === 0) return;

    const paragraphText = currentParagraph.join("\n").trim();
    if (!paragraphText) {
      currentParagraph = [];
      return;
    }

    // Prepend the heading path to the paragraph
    const headingPrefix = headingPath.join(" ");
    const chunk = headingPrefix
      ? `${headingPrefix} ${paragraphText}`
      : paragraphText;

    chunks.push(chunk);
    currentParagraph = [];
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line && line !== "") continue; // Skip if undefined

    // Detect fenced code blocks
    if (line.startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      currentParagraph.push(line);
      continue;
    }

    // If we're in a code block, just add to current paragraph
    if (inCodeBlock) {
      currentParagraph.push(line);
      continue;
    }

    // Check if this is a heading
    const headingLevel = getHeadingLevel(line);
    if (headingLevel !== null) {
      // Flush any existing paragraph before updating heading path
      flushParagraph();

      // Update the heading path
      const headingText = line.substring(headingLevel + 1).trim();
      updateHeadingPath(headingLevel, headingText);
      continue;
    }

    // Check if this is an empty line (paragraph break)
    if (line.trim() === "") {
      // Flush the current paragraph
      flushParagraph();
      continue;
    }

    // Add line to current paragraph
    currentParagraph.push(line);

    // Check if we've exceeded maxChars and should split
    const currentText = currentParagraph.join("\n");
    if (currentText.length >= maxChars) {
      flushParagraph();
    }
  }

  // Flush any remaining paragraph
  flushParagraph();

  return chunks;
}

const chunkDocument = (text: string) => {
  if (text.trim().startsWith("#")) {
    return chunkMarkdown(text);
  } else {
    return chunkNotes(text);
  }
};

export { chunkDocument };
