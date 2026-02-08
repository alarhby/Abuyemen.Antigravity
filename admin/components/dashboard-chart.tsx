'use client';

import { ResponsiveContainer, Tooltip, XAxis, YAxis, Bar, BarChart } from "recharts";

interface DashboardChartProps {
  data: Array<{ name: string; total: number }>;
}

export default function DashboardChart({ data }: DashboardChartProps) {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={data}>
        <XAxis 
          dataKey="name" 
          stroke="#888888" 
          fontSize={12} 
          tickLine={false} 
          axisLine={false} 
        />
        <YAxis 
          stroke="#888888" 
          fontSize={12} 
          tickLine={false} 
          axisLine={false} 
          tickFormatter={(value) => `$${value}`} 
        />
        <Bar 
          dataKey="total" 
          fill="currentColor" 
          radius={[4, 4, 0, 0]} 
          className="fill-primary" 
        />
        <Tooltip 
          contentStyle={{ 
            borderRadius: '1rem', 
            border: '1px solid var(--border)', 
            backgroundColor: 'var(--background)' 
          }}
          cursor={{ fill: 'var(--muted)', opacity: 0.4 }}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
