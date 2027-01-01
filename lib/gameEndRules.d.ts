import Defeated from '@civ-clone/core-player/Rules/Defeated';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import GameOver from '@civ-clone/core-turn-based-game/Rules/GameOver';
import Player from '@civ-clone/core-player/Player';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
import Turn from '@civ-clone/core-turn-based-game/Turn';
export type GameEndGame = Pick<
  Game,
  'clients' | 'engine' | 'gameResult' | 'players' | 'playerWorlds' | 'rules'
> & {
  turn: Turn;
};
/**
 * A way to win, looked for as a turn ends, once every player has moved: `winner` says who has, if anybody. None is looked
 *  for once the game has been won. Register them in the order they count, as the first to have a winner ends the game.
 */
export declare const victoryRule: (
  prefix: string,
  reason: string,
  winner: (turn: Turn) => Player | null | undefined,
  { gameResult, rules }: Pick<Game, 'gameResult' | 'rules'>
) => End;
/**
 * What every game's ending has in common, whatever its ways to win: one civilization left of several has won by
 *  conquest, the last person's defeat ends it with no winner, and whoever's playing hears that it's over.
 */
export declare const gameEndRules: (
  prefix: string,
  {
    clients,
    engine,
    gameResult,
    players,
    playerWorlds,
    rules,
    turn,
  }: GameEndGame
) => (Defeated | End | GameOver)[];
/** People are told, once, when the year comes within `warning` of `lastYear`. */
export declare const lastYearWarning: (
  prefix: string,
  lastYear: number,
  warning: number,
  { engine, gameResult, year }: Pick<Game, 'engine' | 'gameResult' | 'year'>
) => Start;
export default gameEndRules;
