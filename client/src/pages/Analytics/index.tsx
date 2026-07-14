import { useMemo } from 'react';
import { useTransactions } from '../../hooks/useTransactions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Skeleton } from '../../components/ui/skeleton';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { format, subDays, startOfMonth, startOfWeek, endOfWeek } from 'date-fns';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

export default function Analytics() {
  const { data: response, isLoading } = useTransactions();
  const transactions = response?.data || [];

  const categoryData = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'EXPENSE');
    const map = new Map<string, number>();
    expenses.forEach(t => {
      map.set(t.category, (map.get(t.category) || 0) + t.amount);
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const weeklyTrendData = useMemo(() => {
    const days = 7;
    const now = new Date();
    const dataMap = new Map<string, { income: number, expense: number }>();
    
    for (let i = days - 1; i >= 0; i--) {
      dataMap.set(format(subDays(now, i), 'EEE'), { income: 0, expense: 0 });
    }

    transactions.forEach(t => {
      const d = new Date(t.date);
      if (d >= subDays(now, days)) {
        const key = format(d, 'EEE');
        if (dataMap.has(key)) {
          const curr = dataMap.get(key)!;
          if (t.type === 'INCOME') curr.income += t.amount;
          else curr.expense += t.amount;
        }
      }
    });
    return Array.from(dataMap.entries()).map(([name, values]) => ({ name, ...values }));
  }, [transactions]);

  const monthlyTrendData = useMemo(() => {
    // Current month grouped by week
    const now = new Date();
    const currentMonthTx = transactions.filter(t => new Date(t.date) >= startOfMonth(now));
    const weeksMap = new Map<string, number>();

    currentMonthTx.forEach(t => {
      if (t.type === 'EXPENSE') {
        const d = new Date(t.date);
        const start = format(startOfWeek(d), 'MMM dd');
        const end = format(endOfWeek(d), 'dd');
        const key = `${start}-${end}`;
        weeksMap.set(key, (weeksMap.get(key) || 0) + t.amount);
      }
    });

    return Array.from(weeksMap.entries()).map(([name, expense]) => ({ name, expense }));
  }, [transactions]);

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div><Skeleton className="h-10 w-48 mb-2" /><Skeleton className="h-4 w-64" /></div>
        <div className="grid gap-6 md:grid-cols-2">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-[400px] rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">Deep dive into your financial habits.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        
        <Card className="glass">
          <CardHeader>
            <CardTitle>Expense Breakdown</CardTitle>
            <CardDescription>Where your money went this period</CardDescription>
          </CardHeader>
          <CardContent>
            {categoryData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">No expenses recorded</div>
            ) : (
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {categoryData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(val: number) => formatCurrency(val)}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader>
            <CardTitle>Income vs Expense (Last 7 Days)</CardTitle>
            <CardDescription>Comparing cash flow</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} dx={-10} tickFormatter={(val) => `₹${val/1000}k`} />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                    formatter={(val: number) => formatCurrency(val)}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  />
                  <Legend />
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="glass md:col-span-2">
          <CardHeader>
            <CardTitle>Monthly Spending Trend</CardTitle>
            <CardDescription>Expenses grouped by week for the current month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} dx={-10} tickFormatter={(val) => `₹${val/1000}k`} />
                  <Tooltip 
                    formatter={(val: number) => formatCurrency(val)}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  />
                  <Line type="monotone" dataKey="expense" name="Expense" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
