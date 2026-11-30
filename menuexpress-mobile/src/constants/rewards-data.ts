export type Reward = {
  id: string;
  name: string;
  pointsCost: number;
  image: string;
  availability: string;
  canRedeem: boolean;
};

export const rewards: Reward[] = [
  { id: 'r1', name: 'TODO name', pointsCost: 100, image: '', availability: 'Available', canRedeem: true },
  { id: 'r2', name: 'Crinkle Fries', pointsCost: 150, image: '', availability: 'Available', canRedeem: true },
  { id: 'r3', name: 'Cheeseburger', pointsCost: 300, image: '', availability: 'Available', canRedeem: true },
  { id: 'r4', name: 'Double Stack Burger', pointsCost: 450, image: '', availability: 'Available', canRedeem: true },
  { id: 'r5', name: 'TODO name', pointsCost: 600, image: '', availability: 'Locked', canRedeem: false },
  { id: 'r6', name: 'Chicken Sandwich', pointsCost: 750, image: '', availability: 'Locked', canRedeem: false },
];
