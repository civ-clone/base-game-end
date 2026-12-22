import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Player from '@civ-clone/core-player/Player';
/**
 * The players that are civilizations: everyone but the barbarians, and any a `CountsForConquest` rule leaves out, who
 *  neither win a game nor stand in the way.
 */
export declare const civilizations: (
  players: Player[],
  ruleRegistry?: RuleRegistry
) => Player[];
export default civilizations;
