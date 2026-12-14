// Achievements: earned once, each pays a one-off coin reward.
// The game calls game.award(id) at the moment one is earned (see game.js).
export const ACHIEVEMENTS = [
  { id: 'first-steps', name: 'First steps', desc: 'Run 100 m', reward: 20 },
  { id: 'lakeside', name: 'Lakeside', desc: 'Reach Pokhara', reward: 50 },
  { id: 'forbidden-kingdom', name: 'Forbidden kingdom', desc: 'Reach Mustang', reward: 100 },
  { id: 'base-camp', name: 'Base camp', desc: 'Reach Everest Base Camp', reward: 200 },
  { id: 'across-nepal', name: 'Across Nepal', desc: 'Run from Kathmandu to Everest in one go', reward: 500 },
  { id: 'faster-still', name: 'Faster still', desc: 'Complete the route twice in one run', reward: 1000 },
  { id: 'pocketful', name: 'Pocketful of rupees', desc: 'Collect 100 coins in one run', reward: 50 },
  { id: 'coin-streak', name: 'On a roll', desc: 'Collect 25 coins in a row', reward: 50 },
  { id: 'savings', name: 'Savings', desc: 'Earn 3,000 coins in total', reward: 150 },
  { id: 'souvenir', name: 'Souvenir hunter', desc: 'Find your first souvenir', reward: 30 },
  { id: 'collector', name: 'Collector', desc: 'Find all 8 souvenirs', reward: 500 },
  { id: 'momo-power', name: 'Momo power', desc: 'Smash 5 obstacles in one momo rush', reward: 60 },
  { id: 'yak-attack', name: 'Yak attack', desc: 'Trample 8 obstacles on one yak ride', reward: 80 },
  { id: 'magnet', name: 'Flag bearer', desc: 'Pull in 40 coins with one prayer-flag magnet', reward: 60 },
  { id: 'close-call', name: 'Close call', desc: 'Be saved by Sherpa oxygen', reward: 30 },
  { id: 'new-face', name: 'New face', desc: 'Unlock a new runner', reward: 50 },
  { id: 'full-cast', name: 'Full cast', desc: 'Unlock every runner', reward: 300 },
  { id: 'regular', name: 'Regular', desc: 'Finish 25 runs', reward: 100 },
];

export function getAchievement(id) {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
