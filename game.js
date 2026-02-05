// Main game controller
const Game = (function () {
    const CLASS_LIST = [Warrior, Monk, Wizard, Rogue, Archer];

    let characters = [];
    let turnIndex = 0; // index in characters array for whose turn it is
    let turnCount = 0; // total actions taken
    let isRunning = false;
    let maxTurns = 10;

    // UI elements
    const charsRoot = document.getElementById('characters');
    const statusEl = document.getElementById('status');
    const startBtn = document.getElementById('startBtn');
    const addBtn = document.getElementById('addBtn');
    const nextTurnBtn = document.getElementById('nextTurnBtn');
    const nameInput = document.getElementById('nameInput');
    const classSelect = document.getElementById('classSelect');
    const playerControlledCheckbox = document.getElementById('playerControlled');
    const singlePlayerAiCheckbox = document.getElementById('singlePlayerAi');

    let selectedTargetId = null;

    function randName() {
        const names = ['Aiden', 'Lyra', 'Torin', 'Mira', 'Vox', 'Kira', 'Durn', 'Luna', 'Rokan', 'Zera'];
        return names[Math.floor(Math.random() * names.length)] + Math.floor(Math.random() * 90);
    }

    function randomClass() {
        return CLASS_LIST[Math.floor(Math.random() * CLASS_LIST.length)];
    }

    function createCharacter(name, klass, opts = {}) {
        return new Character(name || klass.name, klass, opts);
    }

    function addCharacterToList(char) {
        characters.push(char);
        render();
    }

    function aliveChars() {
        return characters.filter(c => c.alive);
    }

    function updateStatus() {
        statusEl.textContent = `Turn: ${turnCount} | Alive: ${aliveChars().length}`;
    }

    function render() {
        charsRoot.innerHTML = '';
        characters.forEach((c, idx) => {
            const card = document.createElement('div');
            card.className = 'card' + (c.alive ? '' : ' dead');
            if (isRunning && idx === turnIndex && c.alive) card.classList.add('turn');

            const hdr = document.createElement('div');
            hdr.className = 'hdr';
            hdr.innerHTML = `<div>
        <div class="name">${c.name}</div>
        <div class="small">${c.klass.name} ${c.isPlayerControlled ? '(Player)' : '(AI)'}</div>
      </div>
      <div class="small">ID:${c.id}</div>`;

            const stats = document.createElement('div');
            stats.className = 'stats';
            stats.innerHTML = `
        <div class="stat hp">HP: ${c.hp}/${c.maxHp}</div>
        <div class="stat mana">Mana: ${c.mana}</div>
        <div class="stat dmg">DMG: ${c.damage}</div>
      `;

            const actions = document.createElement('div');
            actions.className = 'actions';

            // make card clickable to select as target
            card.addEventListener('click', (e) => {
                // only allow selecting a target when it's the player's turn and the actor is player-controlled
                if (isRunning && characters[turnIndex] && characters[turnIndex].isPlayerControlled && characters[turnIndex].alive) {
                    if (c.alive && c.id !== characters[turnIndex].id) {
                        // toggle selection
                        selectedTargetId = (selectedTargetId === c.id) ? null : c.id;
                        render(); // refresh to show selection
                    }
                }
            });

            // Determine if this card's character can act now
            const canAct = isRunning && idx === turnIndex && c.alive && c.isPlayerControlled;

            // Attack button (enabled only if this character can act)
            const attackBtn = document.createElement('button');
            attackBtn.textContent = 'Attack';
            attackBtn.disabled = !canAct;
            attackBtn.onclick = (ev) => {
                ev.stopPropagation();
                if (!canAct) return;
                const actor = characters[turnIndex];
                if (!selectedTargetId) {
                    alert('Select a target by clicking their card first.');
                    return;
                }
                const target = characters.find(x => x.id === selectedTargetId && x.alive);
                if (!target) { alert('Invalid target'); return; }
                const res = actor.basicAttack(target);
                if (res) endTurn();
            };

            // Special button
            const specialBtn = document.createElement('button');
            specialBtn.textContent = 'Special';
            specialBtn.disabled = !canAct || !c.canSpecial();
            specialBtn.onclick = (ev) => {
                ev.stopPropagation();
                if (!canAct) return;
                const actor = characters[turnIndex];
                // if special targets self (monk), allow no selection
                let target = null;
                if (actor.klass.name === 'Monk') target = actor; // self-targeting heal
                else {
                    if (!selectedTargetId) { alert('Select a target by clicking their card first.'); return; }
                    target = characters.find(x => x.id === selectedTargetId && x.alive);
                    if (!target) { alert('Invalid target'); return; }
                }
                const ok = actor.useSpecial(target);
                if (ok) endTurn();
                else alert('Special failed (not enough mana or invalid target).');
            };

            // Skip button
            const skipBtn = document.createElement('button');
            skipBtn.textContent = 'Skip';
            skipBtn.disabled = !canAct;
            skipBtn.onclick = (ev) => {
                ev.stopPropagation();
                if (!canAct) return;
                endTurn();
            };

            actions.appendChild(attackBtn);
            actions.appendChild(specialBtn);
            actions.appendChild(skipBtn);

            // Visual selection highlight
            if (selectedTargetId === c.id) card.classList.add('targetable', 'sel');
            else card.classList.add('targetable');

            card.appendChild(hdr);
            card.appendChild(stats);
            card.appendChild(actions);

            charsRoot.appendChild(card);
        });

        updateStatus();

        // Enable or disable nextTurnBtn depending on running and if current actor is human
        if (!isRunning) nextTurnBtn.disabled = true;
        else {
            const actor = characters[turnIndex];
            nextTurnBtn.disabled = !(actor && actor.alive && actor.isPlayerControlled);
        }
    }

    function nextAliveIndex(fromIdx) {
        const n = characters.length;
        if (n === 0) return -1;
        let i = (fromIdx + 1) % n;
        for (let attempts = 0; attempts < n; attempts++) {
            if (characters[i] && characters[i].alive) return i;
            i = (i + 1) % n;
        }
        return -1;
    }

    function evaluateEndGame() {
        const alive = aliveChars();
        if (alive.length <= 1 || turnCount >= maxTurns) {
            isRunning = false;
            // Determine winner (highest hp among alive; if none, highest hp overall)
            let winner = null;
            let bestHp = -1;
            characters.forEach(c => {
                if (c.hp > bestHp) { bestHp = c.hp; winner = c; }
            });
            setTimeout(() => {
                alert(`Game over! Winner: ${winner ? `${winner.name} (${winner.klass.name})` : 'None'}`);
                render();
            }, 100);
            return true;
        }
        return false;
    }

    function aiTakeAction(actor) {
        if (!actor || !actor.alive) return;
        // Prioritize killing blows (either with basic attack or special)
        const opponents = characters.filter(c => c.alive && c.id !== actor.id);
        if (opponents.length === 0) { endTurn(); return; }

        // find any target killable with basic attack
        let target = opponents.find(o => o.hp <= actor.damage);
        let usedSpecial = false;
        if (!target && actor.canSpecial()) {
            // see if special can kill (heuristic map)
            const specialDamageMap = {
                'Warrior': 20,
                'Monk': 0, // Monk heals self so not used as killing blow
                'Wizard': 7,
                'Rogue': 25,
                'Archer': 18
            };
            const sd = specialDamageMap[actor.klass.name] || 0;
            if (sd > 0) {
                target = opponents.find(o => o.hp <= sd);
                if (target) {
                    const ok = actor.useSpecial(target);
                    if (ok) usedSpecial = true;
                }
            }
        }

        if (!target && !usedSpecial) {
            // No killing blow found. Choose random opponent and prefer specials if not self-heal and have mana.
            target = opponents[Math.floor(Math.random() * opponents.length)];
            if (actor.canSpecial() && actor.klass.name !== 'Monk') {
                if (Math.random() < 0.6) {
                    const ok = actor.useSpecial(target);
                    if (ok) usedSpecial = true;
                }
            }
            if (!usedSpecial) actor.basicAttack(target);
        }

        endTurn();
    }

    function endTurn() {
        turnCount++;
        selectedTargetId = null;
        // advance to next alive
        if (evaluateEndGame()) return;
        // find next alive index (wrap)
        const nextIdx = nextAliveIndex(turnIndex);
        if (nextIdx >= 0) turnIndex = nextIdx;
        render();
        // if next is AI, auto-run
        setTimeout(() => {
            const actor = characters[turnIndex];
            if (!isRunning || !actor) return;
            if (!actor.alive) { endTurn(); return; }
            if (!actor.isPlayerControlled) {
                aiTakeAction(actor);
            }
        }, 300);
    }

    // Public API
    return {
        // create 5 random characters and start
        startRandom: function () {
            if (isRunning) { alert('Game already running'); return; }
            // clear previous
            characters = [];
            // generate 5 random characters
            for (let i = 0; i < 5; i++) {
                const cls = randomClass();
                const name = randName();
                // In single-player mode, make only first one player-controlled
                const isSinglePlayer = singlePlayerAiCheckbox.checked;
                const isPlayer = !isSinglePlayer || i === 0;
                characters.push(createCharacter(name, cls, { isPlayerControlled: isPlayer }));
            }
            isRunning = true;
            // ensure starting index is the first player-controlled if single-player, otherwise 0
            if (singlePlayerAiCheckbox.checked) {
                const playerIdx = characters.findIndex(c => c.isPlayerControlled && c.alive);
                turnIndex = playerIdx >= 0 ? playerIdx : 0;
            } else {
                turnIndex = 0;
            }
            turnCount = 0;
            render();
            // If first actor is AI and AI mode, run it
            const actor = characters[turnIndex];
            if (actor && !actor.isPlayerControlled) {
                setTimeout(() => aiTakeAction(actor), 500);
            }
        },

        addCustomBeforeStart: function () {
            if (isRunning) { alert('Cannot add characters after game started'); return; }
            const chosen = {
                'Warrior': Warrior,
                'Monk': Monk,
                'Wizard': Wizard,
                'Rogue': Rogue,
                'Archer': Archer
            }[classSelect.value];
            const name = nameInput.value.trim() || null;
            const playerControlled = playerControlledCheckbox.checked;
            const char = createCharacter(name, chosen, { isPlayerControlled: playerControlled });
            characters.push(char);
            render();
            nameInput.value = '';
        },

        startWithExisting: function () {
            if (isRunning) { alert('Already started'); return; }
            // if no characters have been added, generate random (same behavior as Start Game)
            if (characters.length === 0) {
                this.startRandom();
                return;
            }
            // Fill roster up to 5 with random opponents
            while (characters.length < 5) {
                const cls = randomClass();
                const name = randName();
                // new fillers are AI by default
                characters.push(createCharacter(name, cls, { isPlayerControlled: false }));
            }

            // If single-player: ensure exactly one player-controlled (keep first marked by user if any)
            if (singlePlayerAiCheckbox.checked) {
                const firstPlayerIdx = characters.findIndex(c => c.isPlayerControlled);
                const playerIdx = firstPlayerIdx >= 0 ? firstPlayerIdx : 0;
                characters.forEach((c, idx) => c.isPlayerControlled = (idx === playerIdx));
                turnIndex = playerIdx;
            } else {
                // multiplayer: start at first alive
                turnIndex = characters.findIndex(c => c.alive) || 0;
            }

            isRunning = true;
            turnCount = 0;
            selectedTargetId = null;
            render();

            // If the starting actor is AI, let it act
            const actor = characters[turnIndex];
            if (actor && !actor.isPlayerControlled) {
                setTimeout(() => aiTakeAction(actor), 300);
            }
        },

        watchStats: function () {
            // friendly console output
            console.table(characters.map(c => ({
                id: c.id, name: c.name, class: c.klass.name, hp: c.hp, mana: c.mana, dmg: c.damage, alive: c.alive, player: c.isPlayerControlled
            })));
            return characters;
        },

        // small testing helper to reset
        reset: function () {
            characters = [];
            isRunning = false;
            turnIndex = 0;
            turnCount = 0;
            selectedTargetId = null;
            render();
        }
    };
})();

// wiring UI buttons
document.getElementById('addBtn').addEventListener('click', () => Game.addCustomBeforeStart());
document.getElementById('startBtn').addEventListener('click', () => {
    // If the DOM currently has character cards (user added), use them; otherwise generate random
    const charsRoot = document.getElementById('characters');
    if (charsRoot.children.length === 0 && Game) {
        Game.startRandom();
    } else {
        Game.startWithExisting();
    }
});
document.getElementById('nextTurnBtn').addEventListener('click', () => {
    alert('Use the buttons on the current character card to perform an action (Attack/Special/Skip).');
});

// Expose Game and watchStats to window
window.Game = Game;
window.watchStats = Game.watchStats;

// initial render
Game.reset();