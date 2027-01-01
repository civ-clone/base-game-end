import { conqueror, isConquest } from './conquest';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Client from '@civ-clone/core-client/Client';
import Criterion from '@civ-clone/core-rule/Criterion';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import GameOver from '@civ-clone/core-turn-based-game/Rules/GameOver';
import GameResult from '@civ-clone/core-turn-based-game/GameResult';
import Player from '@civ-clone/core-player/Player';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import endGame from '@civ-clone/core-turn-based-game/lib/endGame';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { yearCrossed } from './year';

export type GameEndGame = Pick<
  Game,
  'clients' | 'engine' | 'gameResult' | 'players' | 'playerWorlds' | 'rules'
> & { turn: Turn };

/**
 * A way to win, looked for as a turn ends, once every player has moved: `winner` says who has, if anybody. None is looked
 *  for once the game has been won. Register them in the order they count, as the first to have a winner ends the game.
 */
export const victoryRule = (
  prefix: string,
  reason: string,
  winner: (turn: Turn) => Player | null | undefined,
  { gameResult, rules }: Pick<Game, 'gameResult' | 'rules'>
): End =>
  new End(
    `${prefix}:turn/end/${reason}`,
    new Effect((turn: Turn): void => {
      // Asked now, and not as a criterion: every one of those is asked before any of these has its effect.
      if (gameResult.get() !== null) {
        return;
      }

      const player = winner(turn) ?? null;

      if (player !== null) {
        endGame(reason, player, gameResult, rules, turn);
      }
    })
  );

/**
 * What every game's ending has in common, whatever its ways to win: one civilization left of several has won by
 *  conquest, the last person's defeat ends it with no winner, and whoever's playing hears that it's over.
 */
export const gameEndRules = (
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
): (Defeated | End | GameOver)[] => [
  victoryRule(
    prefix,
    'conquest',
    () =>
      isConquest(players, playerWorlds, rules)
        ? conqueror(players, rules)
        : null,
    { gameResult, rules }
  ),

  // With several people in the game, it goes on for the others.
  new Defeated(
    `${prefix}:player/defeated/destroyed`,
    new Criterion((player: Player): boolean => isHuman(player, clients)),
    new Criterion(
      (player: Player): boolean =>
        !players
          .entries()
          .some((other) => other !== player && isHuman(other, clients))
    ),
    new Effect((): void => {
      endGame('destroyed', null, gameResult, rules, turn);
    })
  ),

  // With nobody playing (the arena, a headless run) there is no one to choose to keep playing, so the game carries on
  //  with its score final, rather than waiting for ever.
  new GameOver(
    `${prefix}:game-over/carry-on-unattended`,
    new Criterion((): boolean =>
      clients
        .entries()
        .every((client: Client): boolean => client instanceof AIClient)
    ),
    new Effect((result: GameResult): void => result.completeScoring())
  ),
  new GameOver(
    `${prefix}:game-over/emit`,
    new Effect((result: GameResult): void => {
      engine.emit('game:over', result);
    })
  ),
];

/** People are told, once, when the year comes within `warning` of `lastYear`. */
export const lastYearWarning = (
  prefix: string,
  lastYear: number,
  warning: number,
  { engine, gameResult, year }: Pick<Game, 'engine' | 'gameResult' | 'year'>
): Start =>
  new Start(
    `${prefix}:turn/start/retirement-warning`,
    new Criterion((): boolean => gameResult.get() === null),
    new Criterion((turn: Turn): boolean =>
      yearCrossed(year, turn.value(), lastYear - warning)
    ),
    new Effect((): void => {
      engine.emit('game:retirement-warning', lastYear);
    })
  );

export default gameEndRules;
