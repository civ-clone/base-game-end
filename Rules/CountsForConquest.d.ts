import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * Whether `player` counts when the game asks who is left to conquer (`lib/civilizations`). Every rule must agree, so with
 * none registered every civilization does. One that doesn't count neither wins by conquest nor stands in the way of it.
 */
export declare class CountsForConquest extends Rule<[Player], boolean> {}
export default CountsForConquest;
