import React from 'react';
import { 
  LayoutDashboard, 
  Wallet, 
  Zap, 
  Clock, 
  Settings, 
  Plus, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight,
  CheckCircle2,
  BookOpen,
  Download,
  BrainCircuit,
  ChevronRight,
  Menu,
  X,
  Bell,
  User,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, BarChart, Bar, Legend 
} from 'recharts';
import { format } from 'date-fns';
import Markdown from 'react-markdown';
import { useAppState } from './hooks/useAppState';
import { cn, formatCurrency, formatDate } from './lib/utils';
import { getBudgetingTips, getSkillResources, getTaskShortcuts } from './lib/ai';

// --- Components ---

const Card = ({ children, className, title, subtitle, icon: Icon }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className={cn("bg-white rounded-2xl p-6 shadow-sm border border-slate-100", className)}
  >
    <div className="flex items-center justify-between mb-4">
      <div>
        {title && <h3 className="text-lg font-semibold text-slate-800">{title}</h3>}
        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
      </div>
      {Icon && <div className="p-2 bg-slate-50 rounded-xl text-slate-600"><Icon size={20} /></div>}
    </div>
    {children}
  </motion.div>
);

const Button = ({ children, onClick, variant = 'primary', className, icon: Icon, disabled }: any) => {
  const variants = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200",
    secondary: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50",
    ghost: "bg-transparent text-slate-600 hover:bg-slate-100",
    danger: "bg-rose-500 text-white hover:bg-rose-600 shadow-rose-200",
  };

  return (
    <button 
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
        variants[variant as keyof typeof variants],
        className
      )}
    >
      {Icon && <Icon size={18} />}
      {children}
    </button>
  );
};

const Input = ({ label, ...props }: any) => (
  <div className="space-y-1.5">
    {label && <label className="text-sm font-medium text-slate-700 ml-1">{label}</label>}
    <input 
      {...props}
      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
    />
  </div>
);

const Select = ({ label, options, ...props }: any) => (
  <div className="space-y-1.5">
    {label && <label className="text-sm font-medium text-slate-700 ml-1">{label}</label>}
    <select 
      {...props}
      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none appearance-none"
    >
      {options.map((opt: any) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);

// --- Main App ---

export default function App() {
  const { state, addTransaction, addSkill, updateSkillProgress, deleteSkill, addTask, toggleTask, deleteTask, setCurrency, updateProfile, exportToCSV } = useAppState();
  const [activeTab, setActiveTab] = React.useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const [aiTips, setAiTips] = React.useState<string>("");
  const [isLoadingAi, setIsLoadingAi] = React.useState(false);

  // Form States
  const [txForm, setTxForm] = React.useState({ type: 'spend', amount: '', category: '', note: '' });
  const [skillForm, setSkillForm] = React.useState({ name: '', category: '' });
  const [taskForm, setTaskForm] = React.useState({ title: '', hours: '', category: 'Work', reminderTime: '', recurrence: 'none' });

  React.useEffect(() => {
    if (activeTab === 'dashboard' && state.transactions.length > 0) {
      fetchAiTips();
    }
  }, [activeTab]);

  const fetchAiTips = async () => {
    setIsLoadingAi(true);
    const tips = await getBudgetingTips(state.transactions);
    setAiTips(tips);
    setIsLoadingAi(false);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'finance', label: 'Finance', icon: Wallet },
    { id: 'skills', label: 'Skills', icon: Zap },
    { id: 'tasks', label: 'Planner', icon: Clock },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  // Data Processing
  const totalSpend = state.transactions.filter(t => t.type === 'spend').reduce((acc, t) => acc + t.amount, 0);
  const totalSavings = state.transactions.filter(t => t.type === 'saving').reduce((acc, t) => acc + t.amount, 0);
  const totalInvest = state.transactions.filter(t => t.type === 'investment').reduce((acc, t) => acc + t.amount, 0);

  const financeData = [
    { name: 'Spending', value: totalSpend, color: '#f43f5e' },
    { name: 'Savings', value: totalSavings, color: '#10b981' },
    { name: 'Investments', value: totalInvest, color: '#6366f1' },
  ];

  const recentTransactions = state.transactions.slice(0, 5);

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-900 font-sans">
      {/* Sidebar */}
      <motion.aside 
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        className="bg-white border-r border-slate-200 flex flex-col sticky top-0 h-screen z-20"
      >
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shrink-0">
            <TrendingUp size={24} />
          </div>
          {isSidebarOpen && <span className="font-bold text-xl tracking-tight">Zenith</span>}
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all",
                activeTab === item.id 
                  ? "bg-indigo-50 text-indigo-600 font-semibold" 
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              )}
            >
              <item.icon size={22} />
              {isSidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center gap-3 px-3 py-3 text-slate-500 hover:bg-slate-50 rounded-xl transition-all"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            {isSidebarOpen && <span>Collapse</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 p-8 max-w-6xl mx-auto w-full">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              {navItems.find(n => n.id === activeTab)?.label}
            </h1>
            <p className="text-slate-500 mt-1">
              {activeTab === 'profile' ? 'Manage your personal details' : `Welcome back, ${state.userName}.`}
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" icon={Download} onClick={exportToCSV}>Export Data</Button>
            <button 
              onClick={() => setActiveTab('profile')}
              className="w-10 h-10 rounded-full bg-indigo-100 border-2 border-white shadow-sm flex items-center justify-center text-indigo-600 font-bold overflow-hidden"
            >
              {state.userAvatar ? (
                <img src={state.userAvatar} alt={state.userName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                state.userName.charAt(0)
              )}
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {/* Stats Row */}
              <Card title="Total Balance" icon={Wallet} className="md:col-span-1">
                <div className="mt-2">
                  <span className="text-3xl font-bold">{formatCurrency(totalSavings + totalInvest - totalSpend, state.currency)}</span>
                  <div className="flex items-center gap-1 text-emerald-500 text-sm mt-1">
                    <ArrowUpRight size={16} />
                    <span>Healthy status</span>
                  </div>
                </div>
              </Card>

              <Card title="Skill Progress" icon={Zap} className="md:col-span-1">
                <div className="mt-2">
                  <span className="text-3xl font-bold">{state.skills.length}</span>
                  <p className="text-sm text-slate-500 mt-1">Active skills being tracked</p>
                </div>
              </Card>

              <Card title="Tasks Today" icon={Clock} className="md:col-span-1">
                <div className="mt-2">
                  <span className="text-3xl font-bold">
                    {state.tasks.filter(t => t.completed).length}/{state.tasks.length}
                  </span>
                  <p className="text-sm text-slate-500 mt-1">Tasks completed</p>
                </div>
              </Card>

              <Card title="Daily Reminders" icon={CheckCircle2} className="md:col-span-1">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                    <div className="w-2 h-2 rounded-full bg-indigo-500" />
                    <span className="text-sm text-slate-600">Log your daily spends</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                    <div className="w-2 h-2 rounded-full bg-indigo-500" />
                    <span className="text-sm text-slate-600">Update skill progress</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                    <div className="w-2 h-2 rounded-full bg-indigo-500" />
                    <span className="text-sm text-slate-600">Review weekly report</span>
                  </div>
                </div>
              </Card>

              {/* Charts Row */}
              <Card title="Financial Breakdown" className="md:col-span-2">
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={financeData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => state.currency === 'INR' ? `₹${val}` : `$${val}`} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {financeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* AI Insights */}
              <Card title="Zenith AI Insights" icon={BrainCircuit} className="bg-indigo-900 text-white border-none">
                <div className="space-y-4">
                  {isLoadingAi ? (
                    <div className="flex items-center gap-2 text-indigo-200">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-200 border-t-transparent"></div>
                      Thinking...
                    </div>
                  ) : (
                    <div className="text-indigo-100 text-sm leading-relaxed">
                      <div className="markdown-body">
                        <Markdown>{aiTips || "Add some transactions to get personalized budgeting tips!"}</Markdown>
                      </div>
                    </div>
                  )}
                  <Button 
                    variant="ghost" 
                    className="w-full bg-white/10 hover:bg-white/20 text-white border-none"
                    onClick={fetchAiTips}
                  >
                    Refresh Insights
                  </Button>
                </div>
              </Card>

              {/* Recent Activity */}
              <Card title="Recent Transactions" className="md:col-span-3">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-slate-400 text-sm border-b border-slate-100">
                        <th className="pb-4 font-medium">Date</th>
                        <th className="pb-4 font-medium">Category</th>
                        <th className="pb-4 font-medium">Type</th>
                        <th className="pb-4 font-medium text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {recentTransactions.map((tx) => (
                        <tr key={tx.id} className="group hover:bg-slate-50 transition-colors">
                          <td className="py-4 text-sm text-slate-600">{formatDate(tx.date)}</td>
                          <td className="py-4 font-medium">{tx.category}</td>
                          <td className="py-4">
                            <span className={cn(
                              "px-2 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider",
                              tx.type === 'spend' ? "bg-rose-50 text-rose-600" : 
                              tx.type === 'saving' ? "bg-emerald-50 text-emerald-600" : "bg-indigo-50 text-indigo-600"
                            )}>
                              {tx.type}
                            </span>
                          </td>
                          <td className={cn(
                            "py-4 text-right font-bold",
                            tx.type === 'spend' ? "text-rose-600" : "text-emerald-600"
                          )}>
                            {tx.type === 'spend' ? '-' : '+'}{formatCurrency(tx.amount, state.currency)}
                          </td>
                        </tr>
                      ))}
                      {recentTransactions.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-slate-400">No transactions yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'finance' && (
            <motion.div 
              key="finance"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8"
            >
              <div className="md:col-span-1 space-y-6">
                <Card title="Currency Settings" icon={Settings}>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCurrency('USD')}
                      className={cn(
                        "flex-1 py-2 rounded-xl font-medium transition-all",
                        state.currency === 'USD' ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      )}
                    >
                      USD ($)
                    </button>
                    <button
                      onClick={() => setCurrency('INR')}
                      className={cn(
                        "flex-1 py-2 rounded-xl font-medium transition-all",
                        state.currency === 'INR' ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      )}
                    >
                      INR (₹)
                    </button>
                  </div>
                </Card>

                <Card title="Add Transaction" subtitle="Log your daily activity">
                  <form className="space-y-4" onSubmit={(e) => {
                    e.preventDefault();
                    if (!txForm.amount || !txForm.category) return;
                    addTransaction({
                      type: txForm.type as any,
                      amount: parseFloat(txForm.amount),
                      category: txForm.category,
                      date: new Date().toISOString(),
                      note: txForm.note
                    });
                    setTxForm({ type: 'spend', amount: '', category: '', note: '' });
                  }}>
                    <Select 
                      label="Type" 
                      value={txForm.type} 
                      onChange={(e: any) => setTxForm({...txForm, type: e.target.value})}
                      options={[
                        { label: 'Spending', value: 'spend' },
                        { label: 'Saving', value: 'saving' },
                        { label: 'Investment', value: 'investment' },
                      ]}
                    />
                    <Input 
                      label={`Amount (${state.currency === 'INR' ? '₹' : '$'})`} 
                      type="number" 
                      placeholder="0.00"
                      value={txForm.amount}
                      onChange={(e: any) => setTxForm({...txForm, amount: e.target.value})}
                    />
                    <Input 
                      label="Category" 
                      placeholder="e.g. Food, Rent, Salary"
                      value={txForm.category}
                      onChange={(e: any) => setTxForm({...txForm, category: e.target.value})}
                    />
                    <Input 
                      label="Note (Optional)" 
                      placeholder="Quick detail..."
                      value={txForm.note}
                      onChange={(e: any) => setTxForm({...txForm, note: e.target.value})}
                    />
                    <Button className="w-full" icon={Plus}>Add Record</Button>
                  </form>
                </Card>
              </div>

              <div className="md:col-span-2 space-y-6">
                <Card title="Monthly Summary">
                  <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100">
                      <p className="text-xs text-rose-600 font-bold uppercase mb-1">Spent</p>
                      <p className="text-xl font-bold text-rose-700">{formatCurrency(totalSpend, state.currency)}</p>
                    </div>
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                      <p className="text-xs text-emerald-600 font-bold uppercase mb-1">Saved</p>
                      <p className="text-xl font-bold text-emerald-700">{formatCurrency(totalSavings, state.currency)}</p>
                    </div>
                    <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
                      <p className="text-xs text-indigo-600 font-bold uppercase mb-1">Invested</p>
                      <p className="text-xl font-bold text-indigo-700">{formatCurrency(totalInvest, state.currency)}</p>
                    </div>
                  </div>
                  
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={financeData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {financeData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>
            </motion.div>
          )}

          {activeTab === 'skills' && (
            <motion.div 
              key="skills"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <Card title="Add New Skill" subtitle="What do you want to master next?">
                <form className="flex flex-col md:flex-row gap-4" onSubmit={(e) => {
                  e.preventDefault();
                  if (!skillForm.name) return;
                  addSkill({
                    name: skillForm.name,
                    category: skillForm.category || 'General',
                    progress: 0,
                    milestones: []
                  });
                  setSkillForm({ name: '', category: '' });
                }}>
                  <div className="flex-1">
                    <Input 
                      placeholder="Skill name (e.g. Python, Cooking, Public Speaking)"
                      value={skillForm.name}
                      onChange={(e: any) => setSkillForm({...skillForm, name: e.target.value})}
                    />
                  </div>
                  <div className="w-full md:w-48">
                    <Input 
                      placeholder="Category"
                      value={skillForm.category}
                      onChange={(e: any) => setSkillForm({...skillForm, category: e.target.value})}
                    />
                  </div>
                  <Button icon={Plus}>Start Journey</Button>
                </form>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {state.skills.map((skill) => (
                  <SkillCard 
                    key={skill.id} 
                    skill={skill} 
                    onUpdateProgress={(p) => updateSkillProgress(skill.id, p)} 
                    onDelete={() => deleteSkill(skill.id)}
                  />
                ))}
                {state.skills.length === 0 && (
                  <div className="md:col-span-2 py-20 text-center bg-white rounded-2xl border border-dashed border-slate-300">
                    <Zap className="mx-auto text-slate-300 mb-4" size={48} />
                    <h3 className="text-lg font-medium text-slate-600">No skills tracked yet</h3>
                    <p className="text-slate-400">Start adding skills to see your growth!</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'tasks' && (
            <motion.div 
              key="tasks"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8"
            >
              <div className="md:col-span-1 space-y-6">
                <Card title="Plan Your Day" subtitle="Log work hours and tasks">
                  <form className="space-y-4" onSubmit={(e) => {
                    e.preventDefault();
                    if (!taskForm.title) return;
                    addTask({
                      title: taskForm.title,
                      hours: parseFloat(taskForm.hours) || 0,
                      category: taskForm.category,
                      completed: false,
                      date: new Date().toISOString(),
                      reminderTime: taskForm.reminderTime || undefined,
                      recurrence: taskForm.recurrence as any
                    });
                    setTaskForm({ title: '', hours: '', category: 'Work', reminderTime: '', recurrence: 'none' });
                  }}>
                    <Input 
                      label="Task Title"
                      placeholder="What needs to be done?"
                      value={taskForm.title}
                      onChange={(e: any) => setTaskForm({...taskForm, title: e.target.value})}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <Input 
                        label="Estimated Hours"
                        type="number"
                        placeholder="0"
                        value={taskForm.hours}
                        onChange={(e: any) => setTaskForm({...taskForm, hours: e.target.value})}
                      />
                      <Select 
                        label="Category"
                        value={taskForm.category}
                        onChange={(e: any) => setTaskForm({...taskForm, category: e.target.value})}
                        options={[
                          { label: 'Work', value: 'Work' },
                          { label: 'Personal', value: 'Personal' },
                          { label: 'Learning', value: 'Learning' },
                          { label: 'Health', value: 'Health' },
                        ]}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Input 
                        label="Reminder Time"
                        type="time"
                        value={taskForm.reminderTime}
                        onChange={(e: any) => setTaskForm({...taskForm, reminderTime: e.target.value})}
                      />
                      <Select 
                        label="Recurrence"
                        value={taskForm.recurrence}
                        onChange={(e: any) => setTaskForm({...taskForm, recurrence: e.target.value})}
                        options={[
                          { label: 'None', value: 'none' },
                          { label: 'Daily', value: 'daily' },
                          { label: 'Weekly', value: 'weekly' },
                        ]}
                      />
                    </div>
                    <Button className="w-full" icon={Plus}>Add Task</Button>
                  </form>
                </Card>
              </div>

              <div className="md:col-span-2 space-y-6">
                <Card title="Daily Planner" subtitle={format(new Date(), 'EEEE, MMMM do')}>
                  <div className="space-y-3">
                    {state.tasks.filter(t => format(new Date(t.date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')).map((task) => (
                      <TaskItem 
                        key={task.id} 
                        task={task} 
                        onToggle={() => toggleTask(task.id)} 
                        onDelete={() => deleteTask(task.id)}
                      />
                    ))}
                    {state.tasks.length === 0 && (
                      <div className="py-12 text-center text-slate-400">
                        No tasks for today. Enjoy your time!
                      </div>
                    )}
                  </div>
                </Card>

                <Card title="Weekly Productivity" subtitle="Time usage insights">
                  <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={state.tasks.slice(-7)}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="title" axisLine={false} tickLine={false} hide />
                        <YAxis axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="hours" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-2xl mx-auto"
            >
              <Card title="User Profile" subtitle="Update your personal information">
                <div className="space-y-6">
                  <div className="flex flex-col items-center mb-8">
                    <div className="w-24 h-24 rounded-full bg-indigo-100 border-4 border-white shadow-md flex items-center justify-center text-indigo-600 text-3xl font-bold overflow-hidden mb-4">
                      {state.userAvatar ? (
                        <img src={state.userAvatar} alt={state.userName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        state.userName.charAt(0)
                      )}
                    </div>
                    <p className="text-sm text-slate-500">Your profile picture is updated via URL</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input 
                      label="Full Name"
                      value={state.userName}
                      onChange={(e: any) => updateProfile({ userName: e.target.value })}
                    />
                    <Input 
                      label="Profile Picture URL"
                      placeholder="https://example.com/photo.jpg"
                      value={state.userAvatar || ''}
                      onChange={(e: any) => updateProfile({ userAvatar: e.target.value })}
                    />
                  </div>

                  <Input 
                    label="Personal Bio"
                    placeholder="Tell us about yourself..."
                    value={state.userBio || ''}
                    onChange={(e: any) => updateProfile({ userBio: e.target.value })}
                  />

                  <Input 
                    label="Primary Goal"
                    placeholder="What is your main focus right now?"
                    value={state.userGoal || ''}
                    onChange={(e: any) => updateProfile({ userGoal: e.target.value })}
                  />

                  <div className="pt-4 border-t border-slate-100">
                    <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
                      <h4 className="text-sm font-bold text-indigo-700 mb-1">Privacy Note</h4>
                      <p className="text-xs text-indigo-600 leading-relaxed">
                        All your profile data is stored locally in your browser. We do not send this information to any server.
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function SkillCard({ skill, onUpdateProgress, onDelete }: any) {
  const [resources, setResources] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);

  const fetchResources = async () => {
    setLoading(true);
    const res = await getSkillResources(skill.name);
    setResources(res);
    setLoading(false);
  };

  return (
    <Card className="relative overflow-hidden">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider">{skill.category}</span>
          <h4 className="text-xl font-bold text-slate-800">{skill.name}</h4>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-2xl font-black text-indigo-600">{skill.progress}%</span>
          </div>
          
          <div className="relative">
            <button 
              onClick={() => setShowConfirm(!showConfirm)}
              className={cn(
                "p-2 rounded-lg transition-all",
                showConfirm ? "text-rose-600 bg-rose-50" : "text-slate-400 hover:text-rose-600 hover:bg-rose-50"
              )}
              title="Delete Skill"
            >
              <Trash2 size={18} />
            </button>
            
            <AnimatePresence>
              {showConfirm && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9, x: 10 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9, x: 10 }}
                  className="absolute right-0 top-full mt-2 bg-white border border-slate-200 shadow-xl rounded-xl p-2 flex items-center gap-2 z-10 whitespace-nowrap"
                >
                  <span className="text-xs font-medium text-slate-600 px-2">Delete?</span>
                  <button 
                    onClick={onDelete}
                    className="px-3 py-1 bg-rose-500 text-white text-xs font-bold rounded-lg hover:bg-rose-600 transition-colors"
                  >
                    Yes
                  </button>
                  <button 
                    onClick={() => setShowConfirm(false)}
                    className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg hover:bg-slate-200 transition-colors"
                  >
                    No
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="w-full bg-slate-100 h-2.5 rounded-full mb-6 overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${skill.progress}%` }}
          className="h-full bg-indigo-600 rounded-full"
        />
      </div>

      <div className="flex gap-2 mb-6">
        {[25, 50, 75, 100].map((p) => (
          <button
            key={p}
            onClick={() => onUpdateProgress(p)}
            className={cn(
              "flex-1 py-1.5 text-xs font-bold rounded-lg transition-all",
              skill.progress === p ? "bg-indigo-600 text-white" : "bg-slate-50 text-slate-500 hover:bg-slate-100"
            )}
          >
            {p}%
          </button>
        ))}
      </div>

      <div className="pt-4 border-t border-slate-50">
        <button 
          onClick={fetchResources}
          className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
        >
          <BookOpen size={16} />
          {resources ? "Refresh Resources" : "Get Learning Resources"}
        </button>
        
        {loading && <div className="mt-2 text-xs text-slate-400 animate-pulse">Fetching AI suggestions...</div>}
        
        {resources && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-3 p-3 bg-indigo-50 rounded-xl text-sm text-indigo-900 leading-relaxed"
          >
            <div className="markdown-body">
              <Markdown>{resources}</Markdown>
            </div>
          </motion.div>
        )}
      </div>
    </Card>
  );
}

function TaskItem({ task, onToggle, onDelete }: any) {
  const [shortcut, setShortcut] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);

  const fetchShortcut = async () => {
    setLoading(true);
    const res = await getTaskShortcuts(task.title);
    setShortcut(res);
    setLoading(false);
  };

  return (
    <div className="group bg-white border border-slate-100 p-4 rounded-2xl hover:shadow-md transition-all">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <button 
            onClick={onToggle}
            className={cn(
              "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shrink-0",
              task.completed ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-200 text-transparent"
            )}
          >
            <CheckCircle2 size={14} />
          </button>
          <div className="min-w-0">
            <h5 className={cn("font-semibold truncate", task.completed && "line-through text-slate-400")}>{task.title}</h5>
            <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5 flex-wrap">
              <span className="px-1.5 py-0.5 bg-slate-50 rounded text-slate-500">{task.category}</span>
              <span>•</span>
              <span>{task.hours} hrs</span>
              {task.reminderTime && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-indigo-500 font-medium">
                    <Bell size={10} />
                    {task.reminderTime} {task.recurrence !== 'none' && `(${task.recurrence})`}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={fetchShortcut}
            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
            title="Get AI Shortcut"
          >
            <BrainCircuit size={18} />
          </button>
          
          <div className="relative">
            <button 
              onClick={() => setShowConfirm(!showConfirm)}
              className={cn(
                "p-2 rounded-lg transition-all",
                showConfirm ? "text-rose-600 bg-rose-50" : "text-slate-400 hover:text-rose-600 hover:bg-rose-50"
              )}
              title="Delete Task"
            >
              <Trash2 size={18} />
            </button>
            
            <AnimatePresence>
              {showConfirm && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9, x: 10 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9, x: 10 }}
                  className="absolute right-full mr-2 top-0 bg-white border border-slate-200 shadow-xl rounded-xl p-2 flex items-center gap-2 z-10 whitespace-nowrap"
                >
                  <span className="text-xs font-medium text-slate-600 px-2">Delete?</span>
                  <button 
                    onClick={onDelete}
                    className="px-3 py-1 bg-rose-500 text-white text-xs font-bold rounded-lg hover:bg-rose-600 transition-colors"
                  >
                    Yes
                  </button>
                  <button 
                    onClick={() => setShowConfirm(false)}
                    className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg hover:bg-slate-200 transition-colors"
                  >
                    No
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {loading && <div className="mt-2 text-[10px] text-slate-400 animate-pulse ml-9">Finding shortcuts...</div>}
      
      {shortcut && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 ml-9 p-3 bg-slate-50 rounded-xl text-sm text-slate-600 border-l-2 border-indigo-400"
        >
          <span className="font-bold text-indigo-600 block mb-1">AI Tip:</span>
          <div className="markdown-body">
            <Markdown>{shortcut}</Markdown>
          </div>
        </motion.div>
      )}
    </div>
  );
}
