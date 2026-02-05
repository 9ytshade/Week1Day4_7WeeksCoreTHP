
// Monk class definition
const Monk = {
    name: 'Monk',
    hp: 120,
    mana: 30,
    damage: 5,
    // Meditate: costs 10 mana, heals self 15
    special: (self, target) => {
        const cost = 10;
        if (!self.spendMana(cost)) return false;
        self.heal(15);
        return { type: 'Meditate', heal: 15, cost, targetId: self.id };
    },
    canSpecial: (self) => self.mana >= 10,
};

window.Monk = Monk;
