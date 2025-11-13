import React, { useState, useEffect, useRef } from 'react';
import { TrendingUp, TrendingDown, RefreshCw, Activity, DollarSign, BarChart3 } from 'lucide-react';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

// Daftarkan semua komponen Chart.js yang diperlukan
ChartJS.register(
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function CryptoDashboard() {
  const [cryptoData, setCryptoData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);
  
  // Gunakan ref untuk menyimpan instance chart
  const chartRefs = useRef({
    marketCap: null,
    volume: null,
    priceComparison: null
  });

  const fetchCryptoData = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=idr&order=market_cap_desc&per_page=10&page=1&sparkline=false');
      const data = await response.json();
      setCryptoData(data);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error fetching crypto data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCryptoData();
    const interval = setInterval(fetchCryptoData, 60000);
    
    // Cleanup function untuk destroy chart saat komponen unmount
    return () => {
      clearInterval(interval);
      // Destroy semua chart instances
      Object.values(chartRefs.current).forEach(chartInstance => {
        if (chartInstance) {
          chartInstance.destroy();
        }
      });
    };
  }, []);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatNumber = (value) => {
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(value);
  };

  const totalMarketCap = cryptoData.reduce((sum, coin) => sum + coin.market_cap, 0);
  const totalVolume = cryptoData.reduce((sum, coin) => sum + coin.total_volume, 0);
  const avgChange = cryptoData.length > 0 ? cryptoData.reduce((sum, coin) => sum + coin.price_change_percentage_24h, 0) / cryptoData.length : 0;

  const marketCapChartData = {
    labels: cryptoData.slice(0, 8).map(coin => coin.symbol.toUpperCase()),
    datasets: [{
      label: 'Market Cap',
      data: cryptoData.slice(0, 8).map(coin => coin.market_cap / 1e12),
      backgroundColor: [
        'rgba(255, 99, 132, 0.8)',
        'rgba(54, 162, 235, 0.8)',
        'rgba(255, 206, 86, 0.8)',
        'rgba(75, 192, 192, 0.8)',
        'rgba(153, 102, 255, 0.8)',
        'rgba(255, 159, 64, 0.8)',
        'rgba(199, 199, 199, 0.8)',
        'rgba(83, 102, 255, 0.8)'
      ],
      borderWidth: 2,
      borderColor: '#fff'
    }]
  };

  const priceComparisonData = {
    labels: cryptoData.slice(0, 10).map(coin => coin.symbol.toUpperCase()),
    datasets: [{
      label: 'Current Price (IDR)',
      data: cryptoData.slice(0, 10).map(coin => coin.current_price),
      backgroundColor: cryptoData.slice(0, 10).map(coin => 
        coin.price_change_percentage_24h >= 0 ? 'rgba(34, 197, 94, 0.8)' : 'rgba(239, 68, 68, 0.8)'
      ),
      borderWidth: 1,
      borderColor: cryptoData.slice(0, 10).map(coin => 
        coin.price_change_percentage_24h >= 0 ? 'rgba(34, 197, 94, 1)' : 'rgba(239, 68, 68, 1)'
      )
    }]
  };

  const volumeChartData = {
    labels: cryptoData.slice(0, 8).map(coin => coin.symbol.toUpperCase()),
    datasets: [{
      label: 'Volume 24h (Trillion IDR)',
      data: cryptoData.slice(0, 8).map(coin => coin.total_volume / 1e12),
      fill: true,
      backgroundColor: 'rgba(59, 130, 246, 0.2)',
      borderColor: 'rgba(59, 130, 246, 1)',
      tension: 0.4,
      pointBackgroundColor: 'rgba(59, 130, 246, 1)',
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointRadius: 5,
      pointHoverRadius: 7
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: '#6b7280',
          font: { size: 12 }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.9)',
        padding: 12,
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: 'rgba(75, 85, 99, 0.5)',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(156, 163, 175, 0.1)'
        },
        ticks: {
          color: '#6b7280'
        }
      },
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: '#6b7280'
        }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#6b7280',
          font: { size: 11 },
          padding: 15,
          boxWidth: 12
        }
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.9)',
        padding: 12,
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const value = context.parsed || 0;
            return `${label}: ${value.toFixed(2)}T IDR`;
          }
        }
      }
    }
  };

  const priceComparisonOptions = {
    ...chartOptions,
    scales: {
      ...chartOptions.scales,
      y: {
        ...chartOptions.scales.y,
        type: 'logarithmic'
      }
    }
  };

  // Fungsi untuk menangani pembuatan chart
  const handleChartCreate = (chartType, chartInstance) => {
    chartRefs.current[chartType] = chartInstance;
  };

  if (loading && cryptoData.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-16 h-16 text-purple-400 animate-spin mx-auto mb-4" />
          <p className="text-white text-xl">Loading crypto data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 md:p-8 rounded-2xl">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 flex items-center gap-3">
              <Activity className="w-8 h-8 text-purple-400" />
              Crypto Dashboard Analytics
            </h1>
            <p className="text-gray-400">Real-time cryptocurrency market data</p>
          </div>
          <button
            onClick={fetchCryptoData}
            disabled={loading}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {lastUpdate && (
          <p className="text-gray-400 text-sm mb-6">
            Last updated: {lastUpdate.toLocaleTimeString('id-ID')}
          </p>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-white text-sm font-semibold opacity-90">Total Market Cap</h3>
              <DollarSign className="w-6 h-6 text-white opacity-80" />
            </div>
            <p className="text-white text-2xl font-bold">{formatCurrency(totalMarketCap)}</p>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-white text-sm font-semibold opacity-90">Total Volume 24h</h3>
              <BarChart3 className="w-6 h-6 text-white opacity-80" />
            </div>
            <p className="text-white text-2xl font-bold">{formatCurrency(totalVolume)}</p>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-white text-sm font-semibold opacity-90">Avg Change 24h</h3>
              {avgChange >= 0 ? (
                <TrendingUp className="w-6 h-6 text-white opacity-80" />
              ) : (
                <TrendingDown className="w-6 h-6 text-white opacity-80" />
              )}
            </div>
            <p className={`text-2xl font-bold ${avgChange >= 0 ? 'text-green-200' : 'text-red-200'}`}>
              {avgChange.toFixed(2)}%
            </p>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 shadow-2xl border border-white/20">
            <h3 className="text-white text-lg font-semibold mb-4">Market Cap Distribution</h3>
            <div className="h-80">
              <Doughnut 
                data={marketCapChartData} 
                options={doughnutOptions}
                ref={(ref) => {
                  if (ref) {
                    chartRefs.current.marketCap = ref;
                  }
                }}
              />
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 shadow-2xl border border-white/20">
            <h3 className="text-white text-lg font-semibold mb-4">Volume 24h Trend</h3>
            <div className="h-80">
              <Line 
                data={volumeChartData} 
                options={chartOptions}
                ref={(ref) => {
                  if (ref) {
                    chartRefs.current.volume = ref;
                  }
                }}
              />
            </div>
          </div>
        </div>

        {/* Price Comparison Chart */}
        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 shadow-2xl border border-white/20 mb-8">
          <h3 className="text-white text-lg font-semibold mb-4">Price Comparison</h3>
          <div className="h-96">
            <Bar 
              data={priceComparisonData} 
              options={priceComparisonOptions}
              ref={(ref) => {
                if (ref) {
                  chartRefs.current.priceComparison = ref;
                }
              }}
            />
          </div>
        </div>

        {/* Crypto List Table */}
        <div className="bg-white/10 backdrop-blur-lg rounded-xl shadow-2xl border border-white/20 overflow-hidden">
          <div className="p-6 border-b border-white/20">
            <h3 className="text-white text-lg font-semibold">Top Cryptocurrencies</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">#</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">Coin</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-300 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-300 uppercase tracking-wider">24h Change</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-300 uppercase tracking-wider">Market Cap</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-300 uppercase tracking-wider">Volume 24h</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {cryptoData.map((coin) => (
                  <tr key={coin.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      {coin.market_cap_rank}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <img src={coin.image} alt={coin.name} className="w-8 h-8 rounded-full" />
                        <div>
                          <p className="text-white font-semibold">{coin.name}</p>
                          <p className="text-gray-400 text-sm uppercase">{coin.symbol}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-white font-semibold">
                      {formatCurrency(coin.current_price)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className={`flex items-center justify-end gap-1 ${
                        coin.price_change_percentage_24h >= 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {coin.price_change_percentage_24h >= 0 ? (
                          <TrendingUp className="w-4 h-4" />
                        ) : (
                          <TrendingDown className="w-4 h-4" />
                        )}
                        <span className="font-semibold">
                          {Math.abs(coin.price_change_percentage_24h).toFixed(2)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-gray-300">
                      {formatCurrency(coin.market_cap)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-gray-300">
                      {formatCurrency(coin.total_volume)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-gray-400 text-sm">
          <p>Data provided by CoinGecko API • Updates every 60 seconds</p>
        </div>
      </div>
    </div>
  );
}