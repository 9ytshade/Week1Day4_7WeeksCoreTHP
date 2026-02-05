
// Warrior class definition
const Warrior = {
    name: 'Warrior',
    hp: 100,
    mana: 50,
    damage: 10,
    // Smash: costs 20 mana, deals 20 damage
    special: (self, target) => {
        const cost = 20;
        if (!target || !target.alive) return false;
        if (!self.spendMana(cost)) return false;
        target.takeDamage(20);
        return { type: 'Smash', damage: 20, cost, targetId: target.id };
    },
    canSpecial: (self) => self.mana >= 20,
};

window.Warrior = Warrior;
