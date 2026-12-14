// Playable characters. Unlock with banked coins; each has a small perk.
//
// style fields (see player.js drawFigure):
//   skin / skinBack  skin colour (front / far limbs)
//   shirt            torso colour; torsoW is its thickness
//   shorts           upper-leg colour; pants: if set, the whole leg is this colour
//   shoe             foot colour
//   hat              'topi' | 'beanie' | 'gurkha' | 'bun' | 'crown' | 'none'
//   hatColor         main hat colour
//   pack             backpack colour or null
//   extra            'khukuri' | 'beard' | 'skirt' | 'lakhey' | 'yeti' | null
//   mask / mane      Lakhey only: mask and hair colours
//   scale            drawing scale (the hitbox is the same for everyone, so it's fair)
export const CHARACTERS = [
  {
    id: 'runner',
    name: 'Trail runner',
    nameNe: 'धावक',
    price: 0,
    perk: 'A young trail runner from the hills. No perk, all heart.',
    style: { skin: '#c68a5b', skinBack: '#a8724a', shirt: '#2e86de', shorts: '#2d3436', shoe: '#f39c12', hat: 'topi', hatColor: '#c0392b', pack: '#e17055' },
  },
  {
    id: 'sherpa',
    name: 'Sherpa',
    nameNe: 'शेर्पा',
    price: 300,
    perk: 'At home in the high Himalaya: blizzards barely hide the path.',
    style: { skin: '#b97a4f', skinBack: '#9a643f', shirt: '#d63031', torsoW: 16, shorts: '#2d3436', pants: '#2d3436', shoe: '#6d4c41', hat: 'beanie', hatColor: '#f1c40f', pack: '#0984e3' },
  },
  {
    id: 'gurkha',
    name: 'Gurkha',
    nameNe: 'गोर्खा',
    price: 600,
    perk: 'Brave and tough: starts every run with a Sherpa oxygen.',
    style: { skin: '#b7835a', skinBack: '#996a46', shirt: '#556b2f', shorts: '#4b5d2a', pants: '#4b5d2a', shoe: '#2d2d2d', hat: 'gurkha', hatColor: '#4f5d2f', pack: null, extra: 'khukuri' },
  },
  {
    id: 'sadhu',
    name: 'Sadhu',
    nameNe: 'साधु',
    price: 900,
    perk: 'Deep calm: power-ups last 50% longer.',
    style: { skin: '#a98b73', skinBack: '#8d725d', shirt: '#e67e22', shorts: '#e67e22', shoe: '#8d725d', hat: 'bun', hatColor: '#3e2a1e', pack: null, extra: 'beard' },
  },
  {
    id: 'lakhey',
    name: 'Lakhey',
    nameNe: 'लाखे',
    price: 1200,
    perk: 'The masked demon dancer of Kathmandu festivals: double jump (tap again in the air).',
    style: { skin: '#d19a6a', skinBack: '#b07f55', shirt: '#1e6f50', shorts: '#8e1e14', shoe: '#d9a63a', hat: 'none', pack: null, extra: 'lakhey', mask: '#d63031', mane: '#3b2418' },
  },
  {
    id: 'yeti',
    name: 'Yeti',
    nameNe: 'यति',
    price: 2000,
    perk: 'The legend of the snows: every coin counts double.',
    style: { skin: '#eef2f5', skinBack: '#cfd8dc', shirt: '#eef2f5', torsoW: 18, shorts: '#e3e9ed', pants: '#e3e9ed', shoe: '#90a4ae', hat: 'none', pack: null, extra: 'yeti', scale: 1.12 },
  },
];

export function getCharacter(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}
