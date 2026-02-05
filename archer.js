// Archer: ranged specialist with a piercing arrow special
const Archer = {
    name: 'Archer',
    hp: 80,
    mana: 80,
    damage: 9,
    // Piercing Arrow: costs 30 mana, deals 18 damage
    special: (self, target) => {
        const cost = 30;
        if (!target || !target.alive) return false;
        if (!self.spendMana(cost)) return false;
        target.takeDamage(18);
        return { type: 'Piercing Arrow', damage: 18, cost, targetId: target.id };
    },
    canSpecial: (self) => self.mana >= 30,
};

window.Archer = Archer;