// Rogue: a new class (high burst but squishier)
const Rogue = {
    name: 'Rogue',
    hp: 70,
    mana: 60,
    damage: 12,
    // Backstab: costs 20 mana, deals 25 damage
    special: (self, target) => {
        const cost = 20;
        if (!target || !target.alive) return false;
        if (!self.spendMana(cost)) return false;
        target.takeDamage(25);
        return { type: 'Backstab', damage: 25, cost, targetId: target.id };
    },
    canSpecial: (self) => self.mana >= 20,
};

window.Rogue = Rogue;