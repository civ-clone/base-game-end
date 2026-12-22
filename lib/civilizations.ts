import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import CountsForConquest from '../Rules/CountsForConquest';
import Player from '@civ-clone/core-player/Player';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

/**
 * The players that are civilizations: everyone but the barbarians, and any a `CountsForConquest` rule leaves out, who
 *  neither win a game nor stand in the way.
 */
export const civilizations = (
  players: Player[],
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): Player[] =>
  players.filter(
    (player: Player): boolean =>
      !isBarbarian(player) &&
      ruleRegistry
        .process(CountsForConquest, player)
        .every((counts: boolean): boolean => counts)
  );

export default civilizations;
