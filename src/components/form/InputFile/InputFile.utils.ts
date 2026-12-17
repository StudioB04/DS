const FILE_SIZE_UNITS = [
  ["byte", 1],
  ["kilobyte", 1e3],
  ["megabyte", 1e6],
  ["gigabyte", 1e9],
] as const;

export function formatFileSize(bytes: number) {
  let index = 0;

  while (index < FILE_SIZE_UNITS.length - 1 && bytes >= FILE_SIZE_UNITS[index + 1][1]) index += 1;

  const [unit, divisor] = FILE_SIZE_UNITS[index];

  return new Intl.NumberFormat(undefined, {
    style: "unit",
    unit,
    unitDisplay: "short",
    maximumFractionDigits: 1,
  }).format(bytes / divisor);
}

export function isSameFile(first: File, second: File) {
  return first.name === second.name && first.size === second.size && first.lastModified === second.lastModified;
}

export function matchesAccept(file: File, accept?: string) {
  const tokens = (accept ?? "")
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);

  if (tokens.length === 0) return true;

  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  return tokens.some((token) => {
    if (token.startsWith(".")) return name.endsWith(token);
    if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}

export function setInputFiles(input: HTMLInputElement | null | undefined, files: File[]) {
  if (!input) return;

  const transfer = new DataTransfer();

  for (const file of files) transfer.items.add(file);

  input.files = transfer.files;
}
