'use client';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
const data = [{d:'W1',score:48},{d:'W2',score:55},{d:'W3',score:61},{d:'W4',score:70}];
export default function Dashboard() {
  return <div className="space-y-4"><h1 className="text-2xl font-semibold">Progress Dashboard</h1><div className="card h-80"><ResponsiveContainer width="100%" height="100%"><LineChart data={data}><XAxis dataKey="d"/><YAxis/><Tooltip/><Line dataKey="score" stroke="#22d3ee" /></LineChart></ResponsiveContainer></div></div>;
}
