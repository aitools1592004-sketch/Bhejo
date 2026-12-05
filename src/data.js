// Placeholder tariff and vehicle copy. Replace the fares with the real rate card before launch.
export const INCLUDED_KM = 2;

export const VEHICLES = {
  bike: {
    name: 'Bike',
    kind: 'Two-wheeler with a 45 L box',
    line: 'Documents, food orders and small parcels. It gets through the traffic the others sit in.',
    payload: '20 kg',
    space: '40 × 40 × 40 cm',
    bayOpen: 'Open the box',
    bayClose: 'Close the box',
    base: 45,
    perKm: 9,
    helper: 0,
  },
  trike: {
    name: '3-wheeler',
    kind: 'Three-wheel cargo carrier',
    line: 'Shop restocks, water jars, a dozen cartons. It turns into lanes a truck has to skip.',
    payload: '500 kg',
    space: '5.5 × 4.5 ft',
    bayOpen: 'Drop the tailgate',
    bayClose: 'Lift the tailgate',
    base: 180,
    perKm: 16,
    helper: 120,
  },
  mini: {
    name: 'Mini truck',
    kind: 'Ace-class pickup, open body',
    line: 'The everyday choice for furniture, appliances and wholesale runs across town.',
    payload: '750 kg',
    space: '7 × 4.8 ft',
    bayOpen: 'Drop the tailgate',
    bayClose: 'Lift the tailgate',
    base: 280,
    perKm: 20,
    helper: 150,
  },
  truck: {
    name: '14 ft truck',
    kind: 'Closed-body light truck',
    line: 'A full 1 BHK or a pallet run to the warehouse. The closed body keeps it dry in the rain.',
    payload: '3.5 tonnes',
    space: '14 × 6 × 6 ft',
    bayOpen: 'Open the rear doors',
    bayClose: 'Close the rear doors',
    base: 950,
    perKm: 38,
    helper: 250,
  },
};

// Body paint, plus the lettering colour that stays legible on it.
export const PAINTS = [
  { name: 'Ivory', paint: '#f1efe8', ink: '#e03a12' },
  { name: 'Vermilion', paint: '#d8370f', ink: '#fff6ea' },
  { name: 'Haldi', paint: '#f0b000', ink: '#17181a' },
  { name: 'Bottle green', paint: '#1f4a3a', ink: '#f1efe8' },
  { name: 'Graphite', paint: '#2b2d31', ink: '#f1efe8' },
];

export function fare(id, km, helper) {
  const v = VEHICLES[id];
  const distance = Math.max(0, km - INCLUDED_KM) * v.perKm;
  const help = helper ? v.helper : 0;
  return { base: v.base, distance, help, total: v.base + distance + help };
}
