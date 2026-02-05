// Wizard class as specified in the assignment
const Wizard = {
    name: 'Wizard',
    hp: 10, // yes, fragile
    mana: 200,
    damage: 2,
    // Fireball: costs 25 mana, deals 7 damage
    special: (self, target) => {
        const cost = 25;
        if (!target || !target.alive) return false;
        if (!self.spendMana(cost)) return false;
        target.takeDamage(7);
        return { type: 'Fireball', damage: 7, cost, targetId: target.id };
    },
    canSpecial: (self) => self.mana >= 25,
};

window.Wizard = Wizard;