const icons: Record<string, string> = {
  'gdgl-runtime': 'terminal',
  'gdgl-language': 'code',
  'gdgl-commandregistry': 'layers',
  'gdgl-commandset': 'package',
};

export function softwareIcon(translationKey: string): string {
  return icons[translationKey] ?? 'package';
}
