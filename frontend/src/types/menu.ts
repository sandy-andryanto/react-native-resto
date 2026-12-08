export interface MenuItem {
  id: number;
  name: string;
  image: string | null;
  category: string;
  description: string;
  /** PostgreSQL backend returns a plain number (the old Mongo build returned { $numberDecimal }). */
  price: number;
  rating: number;
}

/** Accepts a number, numeric string or legacy Mongo `{ $numberDecimal }`. */
export function toNumber(value: unknown): number {
  if (value !== null && typeof value === 'object' && '$numberDecimal' in (value as object)) {
    return toNumber((value as { $numberDecimal: unknown }).$numberDecimal);
  }
  const n = typeof value === 'number' ? value : parseFloat(String(value ?? ''));
  return Number.isFinite(n) ? n : 0;
}

export function menuFromJson(json: any): MenuItem {
  return {
    id: Number(json?.id ?? json?._id ?? 0),
    name: String(json?.name ?? ''),
    image: json?.image ?? null,
    category: String(json?.category ?? ''),
    description: String(json?.description ?? ''),
    price: toNumber(json?.price),
    rating: Number(json?.rating ?? 0),
  };
}

export interface TableInfo {
  id: number;
  name: string;
  /** 1 = available, 0 = reserved */
  status: number;
}

export function tableFromJson(json: any): TableInfo {
  return {
    id: Number(json?.id ?? json?._id ?? 0),
    name: String(json?.name ?? ''),
    status: Number(json?.status ?? 0),
  };
}
