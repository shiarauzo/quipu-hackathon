export type HuanucoGroup = "estatal" | "local" | "fuera_del_resumen";

export function parseHuanucoCords(csv: string) {
  return csv.trim().split(/\r?\n/).slice(1).map(row => {
    const [id, color, value, group] = row.split(",");
    return { id, color, value: Number(value), group: group as HuanucoGroup };
  });
}

export function summarizeHuanucoCords(cords: ReturnType<typeof parseHuanucoCords>) {
  const sum = (from: number, to: number) => cords.reduce((total, cord) => {
    const id = Number(cord.id);
    return Number.isInteger(id) && id >= from && id <= to ? total + cord.value : total;
  }, 0);
  const groups = [
    [sum(1, 2), sum(3, 6), sum(25, 25)],
    [sum(7, 12), sum(13, 21), sum(26, 26)],
  ];
  return groups.map(parts => ({ parts, total: parts.reduce((a, b) => a + b, 0) }));
}
