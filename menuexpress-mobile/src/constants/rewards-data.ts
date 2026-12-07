export type Reward = {
  id: string;
  name: string;
  pointsCost: number;
  image: string;
  availability: string;
  canRedeem: boolean;
};

export const rewards: Reward[] = [
  {
    id: 'r1',
    name: 'Small Fountain Drink',
    pointsCost: 100,
    image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=720&q=85',
    availability: 'Available',
    canRedeem: true,
  },
  {
    id: 'r2',
    name: 'Crinkle Fries',
    pointsCost: 150,
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=720&q=85',
    availability: 'Available',
    canRedeem: true,
  },
  {
    id: 'r3',
    name: 'Cheeseburger',
    pointsCost: 300,
    image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=720&q=85',
    availability: 'Available',
    canRedeem: true,
  },
  {
    id: 'r4',
    name: 'Double Stack Burger',
    pointsCost: 450,
    image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=720&q=85',
    availability: 'Available',
    canRedeem: true,
  },
  {
    id: 'r5',
    name: 'Mr. Big Burger',
    pointsCost: 600,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=720&q=85',
    availability: 'Available',
    canRedeem: true,
  },
  {
    id: 'r6',
    name: 'Chicken Sandwich',
    pointsCost: 750,
    image: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=720&q=85',
    availability: 'Available',
    canRedeem: true,
  },
];