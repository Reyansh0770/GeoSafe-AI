import React, { useEffect, useState } from 'react';
import {
  Brain,
  CheckCircle,
  Layers,
  BarChart2,
  GitBranch,
  Info
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { fetchModelMetrics } from '../services/api';
import { ModelMetrics } from '../types';

export const AIPerformance: React.FC = () => {
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchModelMetrics()
      .then((data) => setMetrics(data))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
        <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin" />
        <p className="text-gray-400 text-sm">Extracting model evaluation artifacts...</p>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="p-8 text-center bg-surface border border-border rounded-xl">
        <p className="text-sm text-gray-400">Failed to load AI model metrics.</p>
      </div>
    );
  }

  const rf = metrics.random_forest;
  const dt = metrics.decision_tree;

  // Format Feature Importance data for Recharts
  const featureData = (metrics.feature_importances || []).slice(0, 8).map((f) => ({
    name: f.feature.replace('land_cover_', 'LC: '),
    'Random Forest': Math.round(f.rf_importance * 100),
    'Decision Tree': Math.round(f.dt_importance * 100)
  }));

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-xl bg-surface border border-border">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-white flex items-center space-x-2">
              <Brain className="w-5 h-5 text-cyan-400" />
              <span>Machine Learning Model Evaluation &amp; Spatial Validation</span>
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-semibold">
              SIH26191 F1 Metric
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Spatial block cross-validation evaluated on geographically independent holdout terrain to prevent spatial autocorrelation data leakage.
          </p>
        </div>
        <div className="text-xs text-gray-400 bg-[#0E1526] px-3 py-2 rounded-lg border border-border">
          <span className="text-gray-400">Spatial Validation Split: </span>
          <strong className="text-cyan-300">{metrics.train_samples} Train</strong> /{' '}
          <strong className="text-emerald-300">{metrics.test_samples} Held-out Test</strong>
        </div>
      </div>

      {/* Primary KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Red-Zone F1 (Mandatory SIH Metric) */}
        <div className="bg-surface border border-rose-500/40 rounded-xl p-4 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-semibold text-rose-300 uppercase tracking-wider">
              Red-Zone F1 Score
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-950 text-rose-400 border border-rose-800">
              Mandatory
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-rose-400">
              {(rf.red_zone_f1 * 100).toFixed(1)}%
            </span>
            <span className="text-xs text-gray-400">F1 = {rf.red_zone_f1}</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            Precision: {(rf.red_zone_precision * 100).toFixed(1)}% | Recall: {(rf.red_zone_recall * 100).toFixed(1)}%
          </p>
        </div>

        {/* Macro F1 Score */}
        <div className="bg-surface border border-border rounded-xl p-4 shadow-sm hover:border-cyan-500/30 transition-all">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-semibold text-cyan-300 uppercase tracking-wider">
              Macro F1 Score
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
              All Classes
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-cyan-300">
              {(rf.macro_f1 * 100).toFixed(1)}%
            </span>
            <span className="text-xs text-gray-400">Macro avg</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            Unweighted harmonic mean across High, Moderate, and Low
          </p>
        </div>

        {/* Accuracy */}
        <div className="bg-surface border border-border rounded-xl p-4 shadow-sm hover:border-emerald-500/30 transition-all">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-semibold text-emerald-300 uppercase tracking-wider">
              Overall Accuracy
            </span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-emerald-400">
              {(rf.accuracy * 100).toFixed(1)}%
            </span>
            <span className="text-xs text-gray-400">{metrics.test_samples} test cells</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            Correctly classified holdout geographic cells
          </p>
        </div>

        {/* Comparison Baseline */}
        <div className="bg-surface border border-border rounded-xl p-4 shadow-sm hover:border-border transition-all">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
              Decision Tree Baseline
            </span>
            <GitBranch className="w-4 h-4 text-gray-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-gray-200">
              {(dt.macro_f1 * 100).toFixed(1)}%
            </span>
            <span className="text-xs text-gray-400">Red F1: {(dt.red_zone_f1 * 100).toFixed(1)}%</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            Random Forest outperforms baseline by +{((rf.macro_f1 - dt.macro_f1) * 100).toFixed(1)}% F1
          </p>
        </div>
      </div>

      {/* Spatial Cross-Validation Methodology Note */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/20 to-surface border border-cyan-800/30 text-xs text-gray-300 flex items-start space-x-3">
        <Info className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-cyan-200">
            Spatial Validation Guarantee: Zero Spatial Data Leakage
          </p>
          <p className="text-gray-400 leading-relaxed text-[11px]">
            {metrics.spatial_evaluation_methodology}. Standard random row-level train/test splits artificially inflate accuracy in geospatial machine learning due to spatial autocorrelation between adjacent grid cells. GeoSafe AI enforces spatial block clustering, testing the model strictly on unseen geographic regions to verify genuine out-of-region generalization.
          </p>
        </div>
      </div>

      {/* Confusion Matrix and Feature Importance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Confusion Matrix Visualization */}
        <div className="lg:col-span-5 bg-surface border border-border rounded-xl p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <BarChart2 className="w-4 h-4 text-cyan-400" />
              <span>Random Forest Confusion Matrix</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Predicted versus Ground Truth across held-out testing cells
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs">
              <thead>
                <tr>
                  <th className="p-2 text-left text-gray-500 text-[10px]">Actual \ Predicted</th>
                  <th className="p-2 text-red-400 font-semibold text-[11px]">Pred: High</th>
                  <th className="p-2 text-orange-400 font-semibold text-[11px]">Pred: Mod</th>
                  <th className="p-2 text-emerald-400 font-semibold text-[11px]">Pred: Low</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rf.classes.map((actualClass, rowIdx) => (
                  <tr key={actualClass}>
                    <td className="p-2 text-left font-semibold text-gray-300 text-[11px]">
                      Actual: {actualClass}
                    </td>
                    {rf.confusion_matrix[rowIdx].map((count, colIdx) => {
                      const isDiagonal = rowIdx === colIdx;
                      return (
                        <td
                          key={colIdx}
                          className={`p-3 font-mono font-bold text-sm ${
                            isDiagonal
                              ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-800/40 rounded'
                              : count > 0
                              ? 'bg-rose-950/40 text-rose-300 border border-rose-900/40'
                              : 'text-gray-500'
                          }`}
                        >
                          {count}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="text-[11px] text-gray-400 space-y-1 pt-2 border-t border-border">
            <p>
              &bull; <strong className="text-emerald-400">Diagonal cells</strong> represent correct classifications.
            </p>
            <p>
              &bull; High-hazard red zone recall is {((rf.red_zone_recall) * 100).toFixed(1)}%, ensuring dangerous terrain is accurately flagged for immediate planning.
            </p>
          </div>
        </div>

        {/* Feature Importance Chart */}
        <div className="lg:col-span-7 bg-surface border border-border rounded-xl p-5 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Feature Importance: Random Forest vs. Decision Tree</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Gini impurity reduction across physical terrain and infrastructure variables (%)
            </p>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={featureData} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" unit="%" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                <YAxis dataKey="name" type="category" tick={{ fill: '#E5E7EB', fontSize: 11 }} width={120} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#1F293D',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                  formatter={(value: any) => [`${value}%`, 'Importance']}
                />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#9CA3AF' }} />
                <Bar dataKey="Random Forest" fill="#06B6D4" radius={[0, 4, 4, 0]} />
                <Bar dataKey="Decision Tree" fill="#64748B" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Model Comparison Table */}
      <div className="bg-surface border border-border rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-bold text-white">Model Architecture Performance Benchmark</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0E1526] text-gray-400 uppercase text-[10px] tracking-wider border-b border-border">
              <tr>
                <th className="py-2.5 px-3">Model Architecture</th>
                <th className="py-2.5 px-3">Macro F1 Score</th>
                <th className="py-2.5 px-3">Red-Zone F1</th>
                <th className="py-2.5 px-3">Accuracy</th>
                <th className="py-2.5 px-3">Generalization Strength</th>
                <th className="py-2.5 px-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-gray-300">
              <tr className="bg-cyan-950/20">
                <td className="py-3 px-3 font-bold text-cyan-300">
                  Random Forest Classifier (Primary)
                </td>
                <td className="py-3 px-3 font-semibold text-white">{(rf.macro_f1 * 100).toFixed(1)}%</td>
                <td className="py-3 px-3 font-semibold text-rose-400">{(rf.red_zone_f1 * 100).toFixed(1)}%</td>
                <td className="py-3 px-3 font-semibold text-emerald-400">{(rf.accuracy * 100).toFixed(1)}%</td>
                <td className="py-3 px-3 text-cyan-200">High (120 ensemble trees with balanced weighting)</td>
                <td className="py-3 px-3">
                  <span className="px-2 py-0.5 rounded-full text-[10px] bg-cyan-900 text-cyan-200 border border-cyan-700 font-semibold">
                    Primary Production Model
                  </span>
                </td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-bold text-gray-300">
                  Decision Tree Classifier (Baseline)
                </td>
                <td className="py-3 px-3">{(dt.macro_f1 * 100).toFixed(1)}%</td>
                <td className="py-3 px-3 text-rose-300">{(dt.red_zone_f1 * 100).toFixed(1)}%</td>
                <td className="py-3 px-3 text-emerald-300">{(dt.accuracy * 100).toFixed(1)}%</td>
                <td className="py-3 px-3 text-gray-400">Prone to local overfitting along steep ravines</td>
                <td className="py-3 px-3">
                  <span className="px-2 py-0.5 rounded-full text-[10px] bg-gray-800 text-gray-400 border border-gray-700 font-semibold">
                    Comparison Baseline
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
