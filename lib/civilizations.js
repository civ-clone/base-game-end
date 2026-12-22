"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.civilizations = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const CountsForConquest_1 = require("../Rules/CountsForConquest");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/**
 * The players that are civilizations: everyone but the barbarians, and any a `CountsForConquest` rule leaves out, who
 *  neither win a game nor stand in the way.
 */
const civilizations = (players, ruleRegistry = RuleRegistry_1.instance) => players.filter((player) => !(0, isBarbarian_1.default)(player) &&
    ruleRegistry
        .process(CountsForConquest_1.default, player)
        .every((counts) => counts));
exports.civilizations = civilizations;
exports.default = exports.civilizations;
//# sourceMappingURL=civilizations.js.map