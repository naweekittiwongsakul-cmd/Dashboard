import React from 'react';
import { Trees, CloudFog, Droplets, Coins } from 'lucide-react';

interface Props {
  data: {
    trees: number;
    co2: number;
    water: number;
    cost: number;
  };
}

const ImpactMetrics: React.FC<Props> = ({ data }) => {
  return (
    <div className="bg-gradient-to-br from-eco-900 to-eco-800 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
      {/* Decorative Circles */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-emerald-400 opacity-10 rounded-full blur-2xl"></div>

      <div className="relative z-10 mb-8">
        <h3 className="text-2xl font-bold">Environmental & Cost Impact</h3>
        <p className="text-eco-200">Estimated footprint based on paper consumption</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
        
        {/* Trees */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/10 hover:bg-white/15 transition-colors">
          <div className="flex items-center gap-4 mb-3">
            <div className="bg-emerald-500/20 p-3 rounded-xl text-emerald-300">
              <Trees className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium text-eco-100">Trees Consumed</span>
          </div>
          <div className="text-3xl font-bold">{data.trees.toFixed(2)}</div>
          <div className="text-xs text-eco-300 mt-1">approx. based on standard pulp</div>
        </div>

        {/* CO2 */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/10 hover:bg-white/15 transition-colors">
          <div className="flex items-center gap-4 mb-3">
            <div className="bg-gray-400/20 p-3 rounded-xl text-gray-300">
              <CloudFog className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium text-eco-100">CO2 Emissions</span>
          </div>
          <div className="text-3xl font-bold">{data.co2.toFixed(1)} <span className="text-lg font-normal text-eco-300">kg</span></div>
          <div className="text-xs text-eco-300 mt-1">equivalent carbon footprint</div>
        </div>

        {/* Water */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/10 hover:bg-white/15 transition-colors">
          <div className="flex items-center gap-4 mb-3">
            <div className="bg-blue-400/20 p-3 rounded-xl text-blue-300">
              <Droplets className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium text-eco-100">Water Footprint</span>
          </div>
          <div className="text-3xl font-bold">{data.water.toLocaleString(undefined, { maximumFractionDigits: 0 })} <span className="text-lg font-normal text-eco-300">L</span></div>
          <div className="text-xs text-eco-300 mt-1">virtual water usage</div>
        </div>

        {/* Cost */}
        <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 backdrop-blur-sm rounded-2xl p-5 border border-yellow-500/20 hover:border-yellow-500/40 transition-colors">
          <div className="flex items-center gap-4 mb-3">
            <div className="bg-yellow-500/20 p-3 rounded-xl text-yellow-300">
              <Coins className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium text-yellow-100">Est. Cost</span>
          </div>
          <div className="text-3xl font-bold text-yellow-50">฿{data.cost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
          <div className="text-xs text-yellow-200/70 mt-1">paper & toner (estimated)</div>
        </div>

      </div>
    </div>
  );
};

export default ImpactMetrics;