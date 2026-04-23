export interface GameData {
  ingredients: {
    [key: string]: boolean;
  };
  choppedItems: {
    [key: string]: boolean;
  };
  sauceMixed: boolean;
  layers: number;
  baked: boolean;
  plate: boolean;
}

export interface Ingredient {
  name: string;
  key: string;
  description: string;
}

export const INGREDIENTS: Ingredient[] = [
  { name: "面团", key: "dough", description: "制作面条的原料" },
  { name: "牛肉", key: "beef", description: "美味的肉馅" },
  { name: "番茄", key: "tomato", description: "新鲜的番茄" },
  { name: "奶酪", key: "cheese", description: "香浓的奶酪" },
  { name: "洋葱", key: "onion", description: "美味的洋葱" },
  { name: "大蒜", key: "garlic", description: "提味的大蒜" },
];

export const CHOP_ITEMS: string[] = ["beef", "tomato", "onion", "garlic"];
