export interface User {
  id: number;
  email: string;
  name: string;
  phone: string;
  gender: string; // backend stores lowercase "male" | "female"
  address: string;
}

export function userFromJson(json: any): User {
  return {
    id: Number(json?.id ?? json?._id ?? 0),
    email: String(json?.email ?? ''),
    name: String(json?.name ?? ''),
    phone: String(json?.phone ?? ''),
    gender: String(json?.gender ?? ''),
    address: String(json?.address ?? ''),
  };
}
