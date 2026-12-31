export type Color = { label: string; id: string; hex: string };

export const COLORS: Color[] = [
    { label: "Noir", id: "1", hex: "#000000" },
    { label: "Marron", id: "2", hex: "#8B4513" },
    { label: "Gris", id: "3", hex: "#919191" },
    { label: "Beige", id: "4", hex: "#D4C5A9" },
    { label: "Rose", id: "5", hex: "#FF1493" },
    { label: "Violet", id: "6", hex: "#8B008B" },
    { label: "Rouge", id: "7", hex: "#DC143C" },
    { label: "Jaune", id: "8", hex: "#FFD700" },
    { label: "Bleu", id: "9", hex: "#1E90FF" },
    { label: "Vert", id: "10", hex: "#228B22" },
    { label: "Orange", id: "11", hex: "#FF8C00" },
    { label: "Blanc", id: "12", hex: "#FFFFFF" },
    { label: "Argenté", id: "13", hex: "#C0C0C0" },
    { label: "Doré", id: "14", hex: "#D4AF37" },
    { label: "Multicolore", id: "15", hex: "multi" },
    { label: "Kaki", id: "16", hex: "#6B7A4F" },
    { label: "Turquoise", id: "17", hex: "#40E0D0" },
    { label: "Crème", id: "20", hex: "#F5F0E1" },
    { label: "Abricot", id: "21", hex: "#FBCEB1" },
    { label: "Corail", id: "22", hex: "#FF7F50" },
    { label: "Bordeaux", id: "23", hex: "#722F37" },
    { label: "Rose clair", id: "24", hex: "#F4A7B9" },
    { label: "Lilas", id: "25", hex: "#C8A2C8" },
    { label: "Bleu clair", id: "26", hex: "#87CEEB" },
    { label: "Bleu marine", id: "27", hex: "#000080" },
    { label: "Vert foncé", id: "28", hex: "#006400" },
    { label: "Moutarde", id: "29", hex: "#D4A017" },
    { label: "Menthe", id: "30", hex: "#98FF98" },
    { label: "Transparent", id: "32", hex: "transparent" },
];

const COLORS_BY_ID: Record<string, Color> = Object.create(null);
for (const color of COLORS) {
    COLORS_BY_ID[color.id] = color;
}

export function getColorLabels(ids: string): string[] {
    return ids
        .split(",")
        .map((id) => COLORS_BY_ID[id.trim()]?.label)
        .filter(Boolean) as string[];
}
