import React, { useState } from 'react';
import { runQuantEngine } from './engine';
import { ETFData, BacktestResult } from './types';
import { motion } from 'motion/react';

export default function Dashboard() {
  const [etfCode, setEtfCode] = useState('510300');
  const [result, setResult] = useState<BacktestResult | null>(null);

  const handleBacktest = async () => {
    // Fetch data from the API
    const response = await fetch(`/api/etf-data/${etfCode}`);
    const data: ETFData[] = await response.json();

    const res = runQuantEngine(data, {
      etfCode,
      startDate: '2026-01-01',
      endDate: '2026-04-12',
      initialCapital: 100000,
      ma1: 5,
      ma2: 20,
      commission: 0.00005,
      slippage: 0.0001
    });
    setResult(res);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6 grid grid-cols-12 gap-6">
      {/* 左侧：配置区 */}
      <aside className="col-span-3 bg-gray-900 p-6 rounded-xl border border-gray-800">
        <h2 className="text-xl font-bold mb-6">策略配置</h2>
        <input 
          type="text" 
          value={etfCode} 
          onChange={(e) => setEtfCode(e.target.value)}
          className="w-full p-3 bg-gray-800 rounded-lg mb-4"
          placeholder="输入 ETF 代码"
        />
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleBacktest}
          className="w-full bg-blue-600 p-3 rounded-lg font-bold"
        >
          开始回测
        </motion.button>
      </aside>

      {/* 中间：主视窗 */}
      <main className="col-span-6 bg-gray-900 p-6 rounded-xl border border-gray-800">
        <h2 className="text-xl font-bold mb-6">行情与净值</h2>
        <div className="h-64 bg-gray-800 rounded-lg mb-6 flex items-center justify-center">K线图占位</div>
        <div className="h-64 bg-gray-800 rounded-lg flex items-center justify-center">净值曲线占位</div>
      </main>

      {/* 右侧：统计区 */}
      <section className="col-span-3 bg-gray-900 p-6 rounded-xl border border-gray-800">
        <h2 className="text-xl font-bold mb-6">量化指标</h2>
        {result && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-800 rounded-lg">
              <p className="text-gray-400">年化收益率</p>
              <p className="text-2xl font-bold text-green-500">{(result.cagr * 100).toFixed(2)}%</p>
            </div>
            <div className="p-4 bg-gray-800 rounded-lg">
              <p className="text-gray-400">最大回撤</p>
              <p className="text-2xl font-bold text-red-500">{(result.maxDrawdown * 100).toFixed(2)}%</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
