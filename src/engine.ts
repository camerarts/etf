import { ETFData, BacktestConfig, BacktestResult } from './types';

/**
 * 高性能量化回测引擎
 * 处理 A 股 T+1 撮合逻辑、费率模型及核心指标计算
 */
export function runQuantEngine(data: ETFData[], config: BacktestConfig): BacktestResult {
  let capital = config.initialCapital;
  let position = 0; // 持仓份额
  let cash = config.initialCapital;
  let equityCurve: { date: string; value: number }[] = [];
  let trades: { date: string; type: 'buy' | 'sell'; price: number }[] = [];
  
  let lastBuyDate: string | null = null;
  let maxEquity = capital;
  let maxDrawdown = 0;

  // 1. 模拟回测过程
  for (let i = 0; i < data.length; i++) {
    const day = data[i];
    const ma1 = calculateMA(data, i, config.ma1);
    const ma2 = calculateMA(data, i, config.ma2);

    // 交易逻辑 (示例：双均线策略)
    if (ma1 > ma2 && position === 0 && cash > 0) {
      // 买入
      const buyPrice = day.close * (1 + config.slippage);
      const shares = Math.floor(cash / buyPrice / 100) * 100;
      if (shares > 0) {
        position = shares;
        cash -= shares * buyPrice * (1 + config.commission);
        lastBuyDate = day.date;
        trades.push({ date: day.date, type: 'buy', price: buyPrice });
      }
    } else if (ma1 < ma2 && position > 0 && day.date !== lastBuyDate) {
      // 平仓 (T+1 限制)
      const sellPrice = day.close * (1 - config.slippage);
      cash += position * sellPrice * (1 - config.commission);
      position = 0;
      trades.push({ date: day.date, type: 'sell', price: sellPrice });
    }

    // 2. 计算逐日净值
    const currentEquity = cash + position * day.close;
    equityCurve.push({ date: day.date, value: currentEquity });

    // 3. 计算最大回撤
    if (currentEquity > maxEquity) maxEquity = currentEquity;
    const drawdown = (maxEquity - currentEquity) / maxEquity;
    if (drawdown > maxDrawdown) maxDrawdown = drawdown;
  }

  // 4. 计算核心指标
  const totalReturn = (equityCurve[equityCurve.length - 1].value - config.initialCapital) / config.initialCapital;
  const years = (new Date(data[data.length - 1].date).getTime() - new Date(data[0].date).getTime()) / (1000 * 60 * 60 * 24 * 365);
  const cagr = Math.pow(1 + totalReturn, 1 / years) - 1;
  const sharpeRatio = (cagr - 0.02) / 0.2; // 简化计算
  const calmarRatio = cagr / maxDrawdown;

  return {
    equityCurve,
    totalReturn,
    cagr,
    sharpeRatio,
    maxDrawdown,
    calmarRatio,
    trades
  };
}

function calculateMA(data: ETFData[], index: number, period: number): number {
  if (index < period - 1) return 0;
  let sum = 0;
  for (let i = index - period + 1; i <= index; i++) {
    sum += data[i].close;
  }
  return sum / period;
}
