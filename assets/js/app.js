const items = $input.all();

function sanitizeCurhatReply(rawValue) {
  let text = "";

  if (typeof rawValue === "string") {
    text = rawValue;
  } else if (rawValue && typeof rawValue === "object") {
    const candidates = [
      rawValue.reply,
      rawValue.text,
      rawValue.output,
      rawValue.response,
      rawValue.result,
      rawValue.answer,
      rawValue.content,
      rawValue.message?.content,
      rawValue.message?.text,
      rawValue.choices?.[0]?.message?.content,
      rawValue.choices?.[0]?.text,
      rawValue.data?.reply,
      rawValue.data?.text,
      rawValue.data?.output,
      rawValue.json?.reply,
      rawValue.json?.text,
      rawValue.json?.output
    ];

    for (const candidate of candidates) {
      if (typeof candidate === "string" && candidate.trim() !== "") {
        text = candidate;
        break;
      }
      if (Array.isArray(candidate) && candidate.length > 0) {
        const joined = candidate
          .map((part) =>
            typeof part === "string"
              ? part
              : part?.text || part?.content || ""
          )
          .join("")
          .trim();
        if (joined) {
          text = joined;
          break;
        }
      }
    }
  }

  let clean = String(text || "");

  clean = clean.replace(/```[a-zA-Z0-9_-]*\n?/g, "").replace(/```/g, "");
  clean = clean.replace(/^\s{0,3}#{1,6}\s+/gm, "");
  clean = clean.replace(/(^|\s)#([A-Za-z0-9_]+)/g, "$1$2");
  clean = clean.replace(/^\s*[-+•]\s+/gm, "");
  clean = clean.replace(/^\s*\d+[.)]\s+/gm, "");
  clean = clean.replace(/\*\*\*(.+?)\*\*\*/g, "$1");
  clean = clean.replace(/\*\*(.+?)\*\*/g, "$1");
  clean = clean.replace(/\*(.+?)\*/g, "$1");
  clean = clean.replace(/__(.+?)__/g, "$1");
  clean = clean.replace(/(^|\s)_([^_]+)_(?=\s|[.,!?]|$)/g, "$1$2");
  clean = clean.replace(/[*#]+/g, "");
  clean = clean.replace(/[ \t]{2,}/g, " ");
  clean = clean.replace(/\n{3,}/g, "\n\n").trim();

  if (clean && !/[.!?…🫂✨🎙️]$/.test(clean)) {
    clean = `${clean}.`;
  }

  return clean;
}

if (!Array.isArray(items) || items.length === 0) {
  return [{ json: { reply: "" } }];
}

return items.map((item) => ({
  json: {
    reply: sanitizeCurhatReply(item?.json ?? item ?? {})
  }
}));
