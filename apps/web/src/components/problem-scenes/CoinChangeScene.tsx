import { useMemo, useState } from 'react';
import { SceneShell } from './SceneShell';
import type { ProblemSceneProps } from './types';

export function CoinChangeScene({ parsedInput, onGoToLayer }: ProblemSceneProps) {
  const coins = useMemo(
    () =>
      Array.isArray(parsedInput.coins) && parsedInput.coins.length > 0
        ? [...(parsedInput.coins as number[])].sort((a, b) => b - a)
        : [4, 3, 1],
    [parsedInput.coins]
  );
  const amount = typeof parsedInput.amount === 'number' && parsedInput.amount >= 0 ? parsedInput.amount : 6;

  const [pickedCoins, setPickedCoins] = useState<number[]>([]);
  const currentSum = pickedCoins.reduce((a, b) => a + b, 0);
  const remaining = amount - currentSum;

  const greedySolution = useMemo(() => {
    let rem = amount;
    const used: number[] = [];
    for (const c of coins) {
      while (rem >= c && used.length < 30) {
        used.push(c);
        rem -= c;
      }
    }
    return { used, rem };
  }, [coins, amount]);

  const dpOptimalCount = useMemo(() => {
    const dp = new Array<number>(amount + 1).fill(Infinity);
    dp[0] = 0;
    for (let a = 1; a <= amount; a++) {
      for (const c of coins) {
        if (c <= a && dp[a - c]! + 1 < dp[a]!) dp[a] = dp[a - c]! + 1;
      }
    }
    return dp[amount] === Infinity ? -1 : dp[amount]!;
  }, [coins, amount]);

  return (
    <SceneShell
      title="Coin Change — Why Greedy Can Fail"
      subtitle={`Click coins to build Target = ${amount} using the fewest coins possible.`}
      onGoToLayer={onGoToLayer}
      explanation={`Your selection: ${pickedCoins.length} coin(s) summing to ${currentSum} (${
        remaining === 0 ? 'TARGET REACHED!' : remaining > 0 ? `${remaining} left` : `${-remaining} over target!`
      }). Greedy picks [${greedySolution.used.join(', ')}] (${greedySolution.used.length} coins), whereas DP finds ${
        dpOptimalCount === -1 ? 'impossible' : `${dpOptimalCount} coin(s)`
      } — e.g. for coins [4,3,1] and target 6, greedy takes 4+1+1 (3 coins) while 3+3 uses only 2!`}
      controls={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span>
            Sum: <strong className={remaining === 0 ? 'text-accent-emerald' : remaining < 0 ? 'text-accent-rose' : 'text-accent-cyan'}>{currentSum} / {amount}</strong>
          </span>
          <span>Coins used: <strong>{pickedCoins.length}</strong> (Optimal DP: <strong>{dpOptimalCount}</strong>)</span>
          <button
            type="button"
            onClick={() => setPickedCoins([])}
            className="rounded border border-border-subtle bg-bg-primary px-2 py-1 text-text-secondary hover:text-text-primary"
          >
            Clear Coins
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {coins.map((c, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPickedCoins((p) => [...p, c])}
              className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-amber-400/60 bg-amber-500/15 font-mono text-sm font-bold text-amber-300 transition-transform hover:scale-105"
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex min-h-[36px] flex-wrap items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-secondary/60 p-2">
          {pickedCoins.length === 0 ? (
            <span className="text-xs text-text-muted">Click coin denominations above to add them...</span>
          ) : (
            pickedCoins.map((c, i) => (
              <span
                key={i}
                className="rounded-full border border-accent-cyan/40 bg-accent-cyan/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-accent-cyan"
              >
                +{c}
              </span>
            ))
          )}
        </div>
      </div>
    </SceneShell>
  );
}
