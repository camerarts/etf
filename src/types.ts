export interface ETFData {
  date: string;
  open: number;
  close: number;
  high: number;
  low: number;
  volume: number;
}

export interface BacktestConfig {
  etfCode: string;
  startDate: string;
  endDate: string;
  initialCapital: number;
  ma1: number;
  ma2: number;
  commission: number;
  slippage: number;
}

export interface BacktestResult {
  equityCurve: { date: string; value: number }[];
  totalReturn: number;
  cagr: number;
  sharpeRatio: number;
  maxDrawdown: number;
  calmarRatio: number;
  trades: {
    date: string;
    type: 'buy' | 'sell';
    price: number;
  }[];
}
