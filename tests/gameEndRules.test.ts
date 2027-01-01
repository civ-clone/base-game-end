import {
  gameEndRules,
  lastYearWarning,
  victoryRule,
} from '../lib/gameEndRules';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Client from '@civ-clone/core-client/Client';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerWorld from '@civ-clone/core-player-world/PlayerWorld';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
import World from '@civ-clone/core-world/World';
import Year from '@civ-clone/core-game-year/Rules/Year';
import Civilization from '@civ-clone/core-civilization/Civilization';
import { expect } from 'chai';

describe('gameEndRules', (): void => {
  /** A game of `people`, and as many computer players as make it up to three. */
  const setUp = (people: number) => {
    const game = new Game(),
      told: string[] = [],
      players = [0, 1, 2].map((index): Player => {
        const player = new Player(game.rules);

        player.setCivilization(new Civilization());
        game.players.register(player);
        game.playerWorlds.register(
          new PlayerWorld(player, {} as unknown as World, game.rules)
        );
        game.clients.register(
          new (index < people ? Client : AIClient)(player, () => 0)
        );

        return player;
      });

    game.rules.register(...gameEndRules('test', game));
    ['game:over', 'game:retirement-warning'].forEach((event) =>
      game.engine.on(event, (): void => {
        told.push(event);
      })
    );

    return {
      game,
      players,
      told,
      end: (): void => {
        game.rules.process(End, game.turn);
      },
      lose: (player: Player): void => {
        game.players.unregister(player);
        game.rules.process(Defeated, player, null);
      },
      result: (): [string, number] | null => {
        const result = game.gameResult.get();

        return (
          result && [
            result.reason(),
            players.indexOf(result.winner() as Player),
          ]
        );
      },
    };
  };

  it('should be won by conquest by whoever’s left', (): void => {
    const { end, lose, players, result, told } = setUp(1);

    end();
    lose(players[1]);
    end();
    expect(result()).eql(null);
    lose(players[2]);
    end();
    expect(result()).eql(['conquest', 0]);
    expect(told).eql(['game:over']);
    end();
    expect(told).lengthOf(1);
  });

  it('should end once the last person is out of it', (): void => {
    const { lose, players, result } = setUp(2);

    lose(players[0]);
    expect(result()).eql(null);
    lose(players[1]);
    expect(result()).eql(['destroyed', -1]);
  });

  it('should go on with nobody playing', (): void => {
    const { end, game, lose, players } = setUp(0);

    lose(players[1]);
    lose(players[2]);
    end();
    expect(game.gameResult.get()!.scoringComplete()).equal(true);
  });

  it('should be won by the first way that anybody has', (): void => {
    const { end, game, players, result } = setUp(1);
    let asked = 0;

    game.rules.register(
      victoryRule('test', 'nobody', () => null, game),
      victoryRule('test', 'culture', () => players[1], game),
      victoryRule(
        'test',
        'date',
        () => {
          asked++;

          return players[0];
        },
        game
      )
    );
    end();
    expect(result()).eql(['culture', 1]);
    expect(asked).equal(0);
  });

  it('should say once that the last year is coming', (): void => {
    const { game, told } = setUp(1);

    game.rules.register(
      new Year(new Effect((turn: number): number => 1900 + turn * 10)),
      lastYearWarning('test', 2000, 20, game)
    );

    for (let turn = 1; turn < 12; turn++) {
      game.turn.set(turn);
      game.rules.process(Start, game.turn);
    }

    expect(told).eql(['game:retirement-warning']);
  });
});
