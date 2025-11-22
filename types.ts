export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviews: number;
  image: string;
  description: string;
  features: string[];
  isBestSeller?: boolean;
  stock: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  addresses: Address[];
  orders: Order[];
}

export interface Address {
  id: string;
  type: 'Home' | 'Work';
  street: string;
  city: string;
  state: string;
  zip: string;
}

export interface Order {
  id: string;
  date: string;
  status: 'Processing' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  total: number;
  items: CartItem[];
}

export enum SortOption {
  POPULARITY = 'Popularity',
  LOW_TO_HIGH = 'Price: Low to High',
  HIGH_TO_LOW = 'Price: High to Low',
  NEWEST = 'Newest First'
}