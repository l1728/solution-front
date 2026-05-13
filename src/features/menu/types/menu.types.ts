export type MenuItem = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  calories?: number;
  portion?: string;
  imageUrl?: string;
  allergens: string[];
};
