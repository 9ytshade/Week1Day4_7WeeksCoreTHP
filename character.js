// Base Character class and helper utilities

class Character {
    constructor(name, klass, opts = {}) {
        this.name = name || klass.name;
        this.klass = klass; // reference to class definition object
        this.maxHp = klass.hp;
        this.hp = klass.hp;
        this.mana = klass.mana;
        this.damage = klass.damage;
        this.alive = true;
        this.isPlayerControlled = opts.isPlayerControlled ?? true;
        this.id = Character._nextId++;
    }

    takeDamage(amount) {
        if (!this.alive) return;
        this.hp -= amount;
        if (this.hp <= 0) {
            this.hp = 0;
            this.alive = false;
        }
    }

    heal(amount) {
        if (!this.alive) return;
        this.hp = Math.min(this.maxHp, this.hp + amount);
    }

    spendMana(cost) {
        if (this.mana < cost) return false;
        this.mana -= cost;
        return true;
    }

    basicAttack(target) {
        if (!this.alive || !target || !target.alive) return false;
        target.takeDamage(this.damage);
        return { type: 'attack', damage: this.damage, targetId: target.id };
    }

    useSpecial(target) {
        // delegated to klass implementation; returns truthy result object when executed, otherwise false
        if (!this.alive) return false;
        return this.klass.special(this, target);
    }

    canSpecial() {
        return this.klass.canSpecial(this);
    }
}
Character._nextId = 1;

// Expose to global for other modules
window.Character = Character;