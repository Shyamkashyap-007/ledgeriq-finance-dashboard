import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { format, subDays, isAfter } from 'date-fns';
import { useDashboardSummary, useSmartInsights } from '../../hooks/useDashboard';
import { useTransactions } from '../../hooks/useTransactions';
import { useNotifications } from '../../hooks/useNotifications';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Skeleton } from '../../components/ui/skeleton';
import { Activity, CreditCard, DollarSign, Target, Sparkles, TrendingUp, Bell } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

const CircularProgress = ({ value, label, status }: { value: number, label: string, status: string }) => {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;
  
  const colorMap = {
    'Excellent': 'text-emerald-500',
    'Good': 'text-blue-500',
    'Average': 'text-yellow-500',
    'Poor': 'text-destructive',
  };
  const color = colorMap[status as keyof typeof colorMap] || 'text-primary';

  return (
    <div className="relative flex items-center justify-center">
      <svg className="transform -rotate-90 w-32 h-32">
        <circle cx="64" cy="64" r={radius} stroke="currentColor" strokeWidth="8" fill="transparent" className="text-muted/30" />
        <motion.circle
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          cx="64"
          cy="64"
          r={radius}
          stroke="currentColor"
          strokeWidth="8"
          fill="transparent"
          strokeDasharray={circumference}
          className={`${color} drop-shadow-sm`}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-bold tracking-tighter">{value}</span>
        <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const { data: summary, isLoading: isSummaryLoading } = useDashboardSummary();
  const { data: insights, isLoading: isInsightsLoading } = useSmartInsights();
  const { data: txResponse, isLoading: isTxLoading } = useTransactions({ limit: 50 }); // Fetch recent for chart
  const { data: notifications } = useNotifications();

  const chartData = useMemo(() => {
    if (!txResponse?.data) return [];
    
    // Group last 14 days
    const days = 14;
    const now = new Date();
    const dataMap = new Map<string, { income: number, expense: number }>();
    
    for (let i = days - 1; i >= 0; i--) {
      const d = subDays(now, i);
      dataMap.set(format(d, 'MMM dd'), { income: 0, expense: 0 });
    }

    const recentLimit = subDays(now, days);
    txResponse.data.forEach(t => {
      const tDate = new Date(t.date);
      if (isAfter(tDate, recentLimit)) {
        const key = format(tDate, 'MMM dd');
        if (dataMap.has(key)) {
          const current = dataMap.get(key)!;
          if (t.type === 'INCOME') current.income += t.amount;
          else current.expense += t.amount;
        }
      }
    });

    return Array.from(dataMap.entries()).map(([name, values]) => ({ name, ...values }));
  }, [txResponse]);

  if (isSummaryLoading || isInsightsLoading || isTxLoading) {
    return (
      <div className="space-y-6">
        <div><Skeleton className="h-10 w-48 mb-2" /><Skeleton className="h-4 w-64" /></div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Skeleton className="col-span-4 h-[400px] rounded-xl" />
          <Skeleton className="col-span-3 h-[400px] rounded-xl" />
        </div>
      </div>
    );
  }

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
  const budgetSpentPct = summary?.budget?.limit ? Math.min(Math.round((summary.budget.spent / summary.budget.limit) * 100), 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
        <p className="text-muted-foreground">Your financial health at a glance.</p>
      </div>

      <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <motion.div variants={itemVariants}>
          <Card className="glass relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tracking-tight">{formatCurrency(summary?.balance || 0)}</div>
            </CardContent>
          </Card>
        </motion.div>
        
        <motion.div variants={itemVariants}>
          <Card className="glass">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
              <Activity className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-500">{formatCurrency(summary?.income || 0)}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="glass">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Expense</CardTitle>
              <CreditCard className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{formatCurrency(summary?.expense || 0)}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="glass">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Budget Spent</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{budgetSpentPct}%</div>
              <div className="w-full bg-muted rounded-full h-1.5 mt-3 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }} 
                  animate={{ width: `${budgetSpentPct}%` }} 
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className={`h-full ${budgetSpentPct > 90 ? 'bg-destructive' : budgetSpentPct > 75 ? 'bg-yellow-500' : 'bg-primary'}`} 
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">{formatCurrency(summary?.budget?.remaining || 0)} remaining</p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-1 md:col-span-2 lg:col-span-5 glass">
          <CardHeader>
            <CardTitle>Recent Activity (14 Days)</CardTitle>
            <CardDescription>Income and expenses over the last two weeks.</CardDescription>
          </CardHeader>
          <CardContent className="pl-0">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} dx={-10} tickFormatter={(val) => `₹${val/1000}k`} />
                  <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                    labelStyle={{ color: 'hsl(var(--muted-foreground))', marginBottom: '4px' }}
                    formatter={(val: number) => formatCurrency(val)}
                  />
                  <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" />
                  <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1 md:col-span-2 lg:col-span-2 glass flex flex-col items-center justify-center text-center p-6">
          <CardHeader className="pb-0 w-full flex flex-col items-center">
            <TrendingUp className="h-6 w-6 text-primary mb-2" />
            <CardTitle>Financial Health</CardTitle>
            <CardDescription>Your overall score</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center flex-1 pt-6 pb-2">
            <CircularProgress 
              value={summary?.healthScore?.score || 0} 
              label={summary?.healthScore?.status || 'Unknown'} 
              status={summary?.healthScore?.status || 'Average'} 
            />
            <p className="text-sm text-muted-foreground mt-6 text-center max-w-[200px]">
              {summary?.healthScore?.insights?.[0] || 'Keep tracking your expenses to get insights.'}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="glass">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <div>
              <CardTitle>Smart Insights</CardTitle>
              <CardDescription>AI-driven analysis of your spending</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {insights?.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">Not enough data to generate insights.</p>
            ) : (
              <div className="space-y-4 pt-4">
                {insights?.map((insight: string, idx: number) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.1 }}
                    key={idx} className="flex items-start gap-3 text-sm p-3 rounded-lg bg-primary/5 border border-primary/10"
                  >
                    <div className="h-2 w-2 mt-1.5 rounded-full bg-primary flex-shrink-0" />
                    <p className="leading-snug text-foreground/90 font-medium">{insight}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Bell className="h-5 w-5 text-blue-500" />
            <div>
              <CardTitle>Recent Alerts</CardTitle>
              <CardDescription>System notifications and budget warnings</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {!notifications || notifications.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">You're all caught up!</p>
            ) : (
              <div className="space-y-3 pt-4">
                {notifications.slice(0, 4).map((n) => (
                  <div key={n.id} className="flex flex-col gap-1 text-sm p-3 rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{n.title}</span>
                      <span className="text-xs text-muted-foreground">{format(new Date(n.createdAt), 'MMM dd')}</span>
                    </div>
                    <p className="text-muted-foreground leading-snug">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
