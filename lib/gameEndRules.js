"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.lastYearWarning = exports.gameEndRules = exports.victoryRule = void 0;
const conquest_1 = require("./conquest");
const AIClient_1 = require("@civ-clone/core-ai-client/AIClient");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Defeated_1 = require("@civ-clone/core-player/Rules/Defeated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const End_1 = require("@civ-clone/core-turn-based-game/Rules/End");
const GameOver_1 = require("@civ-clone/core-turn-based-game/Rules/GameOver");
const Start_1 = require("@civ-clone/core-turn-based-game/Rules/Start");
const endGame_1 = require("@civ-clone/core-turn-based-game/lib/endGame");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const year_1 = require("./year");
/**
 * A way to win, looked for as a turn ends, once every player has moved: `winner` says who has, if anybody. None is looked
 *  for once the game has been won. Register them in the order they count, as the first to have a winner ends the game.
 */
const victoryRule = (prefix, reason, winner, { gameResult, rules }) => new End_1.default(`${prefix}:turn/end/${reason}`, new Effect_1.default((turn) => {
    var _a;
    // Asked now, and not as a criterion: every one of those is asked before any of these has its effect.
    if (gameResult.get() !== null) {
        return;
    }
    const player = (_a = winner(turn)) !== null && _a !== void 0 ? _a : null;
    if (player !== null) {
        (0, endGame_1.default)(reason, player, gameResult, rules, turn);
    }
}));
exports.victoryRule = victoryRule;
/**
 * What every game's ending has in common, whatever its ways to win: one civilization left of several has won by
 *  conquest, the last person's defeat ends it with no winner, and whoever's playing hears that it's over.
 */
const gameEndRules = (prefix, { clients, engine, gameResult, players, playerWorlds, rules, turn, }) => [
    (0, exports.victoryRule)(prefix, 'conquest', () => (0, conquest_1.isConquest)(players, playerWorlds, rules)
        ? (0, conquest_1.conqueror)(players, rules)
        : null, { gameResult, rules }),
    // With several people in the game, it goes on for the others.
    new Defeated_1.default(`${prefix}:player/defeated/destroyed`, new Criterion_1.default((player) => (0, isHuman_1.default)(player, clients)), new Criterion_1.default((player) => !players
        .entries()
        .some((other) => other !== player && (0, isHuman_1.default)(other, clients))), new Effect_1.default(() => {
        (0, endGame_1.default)('destroyed', null, gameResult, rules, turn);
    })),
    // With nobody playing (the arena, a headless run) there is no one to choose to keep playing, so the game carries on
    //  with its score final, rather than waiting for ever.
    new GameOver_1.default(`${prefix}:game-over/carry-on-unattended`, new Criterion_1.default(() => clients
        .entries()
        .every((client) => client instanceof AIClient_1.default)), new Effect_1.default((result) => result.completeScoring())),
    new GameOver_1.default(`${prefix}:game-over/emit`, new Effect_1.default((result) => {
        engine.emit('game:over', result);
    })),
];
exports.gameEndRules = gameEndRules;
/** People are told, once, when the year comes within `warning` of `lastYear`. */
const lastYearWarning = (prefix, lastYear, warning, { engine, gameResult, year }) => new Start_1.default(`${prefix}:turn/start/retirement-warning`, new Criterion_1.default(() => gameResult.get() === null), new Criterion_1.default((turn) => (0, year_1.yearCrossed)(year, turn.value(), lastYear - warning)), new Effect_1.default(() => {
    engine.emit('game:retirement-warning', lastYear);
}));
exports.lastYearWarning = lastYearWarning;
exports.default = exports.gameEndRules;
//# sourceMappingURL=gameEndRules.js.map