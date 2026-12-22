"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CountsForConquest = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Whether `player` counts when the game asks who is left to conquer (`lib/civilizations`). Every rule must agree, so with
 * none registered every civilization does. One that doesn't count neither wins by conquest nor stands in the way of it.
 */
class CountsForConquest extends Rule_1.default {
}
exports.CountsForConquest = CountsForConquest;
exports.default = CountsForConquest;
//# sourceMappingURL=CountsForConquest.js.map