import { useState, useRef } from 'react';
import { useTransactions, useAddTransaction, useUpdateTransaction, useDeleteTransaction, Transaction } from '../../hooks/useTransactions';
import { Card, CardContent } from '../../components/ui/card';
import { format } from 'date-fns';
import { Trash2, Edit2, Plus, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import TransactionFormModal, { TransactionFormData } from '../../components/TransactionFormModal';

export default function Transactions() {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [type, setType] = useState<string>('ALL');
  
  const { data: response, isLoading } = useTransactions({ 
    page, 
    limit, 
    search: search.length > 2 ? search : undefined,
    type: type !== 'ALL' ? type : undefined
  });
  
  const transactions = response?.data || [];
  const meta = response?.meta;

  const addMutation = useAddTransaction();
  const updateMutation = useUpdateTransaction();
  const deleteMutation = useDeleteTransaction();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  
  const pendingDeletes = useRef<Set<string>>(new Set());
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());

  const handleAddClick = () => {
    setEditingTransaction(null);
    setModalOpen(true);
  };

  const handleEditClick = (t: Transaction) => {
    setEditingTransaction(t);
    setModalOpen(true);
  };

  const handleSubmit = (data: TransactionFormData) => {
    if (editingTransaction) {
      updateMutation.mutate({ id: editingTransaction.id, data }, {
        onSuccess: () => {
          setModalOpen(false);
          toast.success('Transaction updated successfully');
        }
      });
    } else {
      addMutation.mutate(data, {
        onSuccess: () => {
          setModalOpen(false);
          toast.success('Transaction added successfully');
        }
      });
    }
  };

  const handleDelete = (t: Transaction) => {
    // Optimistically hide
    setHiddenIds(prev => new Set(prev).add(t.id));
    pendingDeletes.current.add(t.id);
    
    toast('Transaction deleted', {
      description: `${t.title} - ${t.amount}`,
      action: {
        label: 'Undo',
        onClick: () => {
          pendingDeletes.current.delete(t.id);
          setHiddenIds(prev => {
            const next = new Set(prev);
            next.delete(t.id);
            return next;
          });
          toast.success('Transaction restored');
        },
      },
      duration: 5000,
      onAutoClose: () => {
        // If not undone, actually delete it
        if (pendingDeletes.current.has(t.id)) {
          deleteMutation.mutate(t.id);
          pendingDeletes.current.delete(t.id);
        }
      },
      onDismiss: () => {
        // If dismissed by user swiping, actually delete it
        if (pendingDeletes.current.has(t.id)) {
          deleteMutation.mutate(t.id);
          pendingDeletes.current.delete(t.id);
        }
      }
    });
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
          <p className="text-muted-foreground">Manage your income and expenses.</p>
        </div>
        <Button onClick={handleAddClick} className="gap-2 shadow-sm">
          <Plus className="w-4 h-4" />
          Add Transaction
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search transactions..." 
            className="pl-9 glass"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select value={type} onValueChange={(val) => { setType(val); setPage(1); }}>
            <SelectTrigger className="glass">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Types</SelectItem>
              <SelectItem value="INCOME">Income</SelectItem>
              <SelectItem value="EXPENSE">Expense</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="glass shadow-sm">
        <CardContent className="p-0">
          <div className="w-full">
            {isLoading ? (
              <div className="p-8 text-center text-muted-foreground animate-pulse">Loading transactions...</div>
            ) : transactions.length === 0 ? (
              <div className="py-16 text-center text-muted-foreground flex flex-col items-center">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                  <Search className="w-8 h-8 opacity-50" />
                </div>
                <p>No transactions found.</p>
                <p className="text-sm opacity-70">Try adjusting your filters or add a new one.</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                <AnimatePresence>
                  {transactions.filter(t => !hiddenIds.has(t.id)).map((t) => (
                    <motion.div
                      key={t.id}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0, scale: 0.95 }}
                      className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors group"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${t.type === 'INCOME' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-destructive/10 text-destructive'}`}>
                          {t.type === 'INCOME' ? '+$' : '-$'}
                        </div>
                        <div>
                          <h4 className="font-medium leading-none mb-1.5">{t.title}</h4>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="bg-secondary px-2 py-0.5 rounded-full">{t.category}</span>
                            <span>•</span>
                            <span>{format(new Date(t.date), 'MMM d, yyyy')}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`font-semibold ${t.type === 'INCOME' ? 'text-emerald-500' : ''}`}>
                          {t.type === 'INCOME' ? '+' : '-'}{formatCurrency(t.amount)}
                        </span>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" onClick={() => handleEditClick(t)} className="h-8 w-8 text-muted-foreground hover:text-foreground">
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(t)} className="h-8 w-8 text-muted-foreground hover:bg-destructive hover:text-destructive-foreground">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
          
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-border">
              <span className="text-sm text-muted-foreground">
                Showing {((meta.page - 1) * meta.limit) + 1} to {Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
              </span>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  disabled={page === 1} 
                  onClick={() => setPage(p => p - 1)}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Prev
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  disabled={page === meta.totalPages} 
                  onClick={() => setPage(p => p + 1)}
                >
                  Next <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <TransactionFormModal 
        open={modalOpen} 
        onOpenChange={setModalOpen}
        transaction={editingTransaction}
        onSubmit={handleSubmit}
        isLoading={addMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}
