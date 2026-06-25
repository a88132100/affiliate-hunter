type GenerateSubIdInput = {
  sourcePlatform: string;
  targetPlatform: string;
  topicName: string;
  productName: string;
  date?: Date;
  sequence: number;
};

export function generateSubId({
  sourcePlatform,
  targetPlatform,
  topicName,
  productName,
  date = new Date(),
  sequence,
}: GenerateSubIdInput) {
  return [
    slugify(sourcePlatform, "source"),
    slugify(targetPlatform, "target"),
    slugify(topicName, "topic"),
    formatDate(date),
    `p${String(Math.max(1, sequence)).padStart(2, "0")}`,
    slugify(productName, "product"),
  ].join("_");
}

export function parseSubIdSequence(subId: string | null | undefined) {
  const match = subId?.match(/_p(\d+)_/);

  if (!match) {
    return null;
  }

  const sequence = Number.parseInt(match[1], 10);
  return Number.isFinite(sequence) ? sequence : null;
}

export function slugify(value: string | null | undefined, fallback: string) {
  const slug = (value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return slug || fallback;
}

function formatDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}${month}${day}`;
}
