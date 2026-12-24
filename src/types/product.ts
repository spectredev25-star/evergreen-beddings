export type Category = "bedsheets" | "duvets" | "pillows";
export type Product = {
  id: string; name: string; category: Category; description: string; price: number;
  image: string; sizes: string[]; colours: string[]; material: string; featured?: boolean;
};