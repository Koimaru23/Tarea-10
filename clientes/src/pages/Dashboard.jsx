import { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LogOut, Lock, Users, BarChart2, MessageSquare } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard({ user, setUser }) {
  const [users, setUsers] = useState([]);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwdMessage, setPwdMessage] = useState({ text: '', type: '' });
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/users');
      setUsers(res.data);
      
      // Simple chart data: group by date
      const grouped = res.data.reduce((acc, curr) => {
        const date = new Date(curr.created_at).toLocaleDateString();
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      }, {});
      
      const cData = Object.keys(grouped).map(date => ({
        date,
        usuarios: grouped[date]
      }));
      setChartData(cData.length ? cData : [{date: 'Hoy', usuarios: 0}]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdMessage({ text: '', type: '' });
    try {
      const res = await axios.post('/update-password', { 
        current_password: currentPassword, 
        new_password: newPassword 
      });
      setPwdMessage({ text: res.data.message, type: 'success' });
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPwdMessage({ 
        text: err.response?.data?.message || 'Error al cambiar contraseña', 
        type: 'error' 
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-4 md:p-8 relative overflow-hidden">
      <div className="max-w-6xl mx-auto relative z-10 space-y-8">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-zinc-950/40 border border-zinc-800/50 p-6 rounded-2xl backdrop-blur-xl">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
              Panel de Control
            </h1>
            <p className="text-zinc-400 mt-1">Bienvenido de nuevo, <span className="text-white font-medium">{user.name}</span></p>
          </div>
          <Button onClick={handleLogout} variant="outline" className="border-zinc-700 bg-zinc-900/50 hover:bg-red-500/20 hover:text-red-400 transition-colors">
            <LogOut className="w-4 h-4 mr-2" />
            Cerrar Sesión
          </Button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Chart Section */}
            <Card className="border-zinc-800 bg-zinc-950/40 backdrop-blur-xl">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <BarChart2 className="w-5 h-5 text-zinc-400" />
                  <CardTitle className="text-white">Actividad de Usuarios</CardTitle>
                </div>
                <CardDescription className="text-zinc-400">Nuevos registros a lo largo del tiempo</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                      <XAxis dataKey="date" stroke="#71717a" tick={{fill: '#71717a'}} axisLine={false} />
                      <YAxis stroke="#71717a" tick={{fill: '#71717a'}} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                        itemStyle={{ color: '#c084fc' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="usuarios" 
                        stroke="#c084fc" 
                        strokeWidth={3}
                        dot={{ fill: '#c084fc', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, fill: '#fff' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Users Table */}
            <Card className="border-zinc-800 bg-zinc-950/40 backdrop-blur-xl">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-zinc-400" />
                  <CardTitle className="text-white">Lista de Usuarios</CardTitle>
                </div>
                <CardDescription className="text-zinc-400">Usuarios registrados en el sistema y comentarios básicos</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border border-zinc-800 overflow-hidden">
                  <Table>
                    <TableHeader className="bg-zinc-900/50">
                      <TableRow className="border-zinc-800 hover:bg-transparent">
                        <TableHead className="text-zinc-400 font-medium">Nombre</TableHead>
                        <TableHead className="text-zinc-400 font-medium">Email</TableHead>
                        <TableHead className="text-zinc-400 font-medium">Comentario / Estado</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.length === 0 ? (
                        <TableRow className="border-zinc-800">
                          <TableCell colSpan={3} className="text-center text-zinc-500 py-8">
                            No hay usuarios registrados
                          </TableCell>
                        </TableRow>
                      ) : (
                        users.map((u) => (
                          <TableRow key={u.id} className="border-zinc-800 hover:bg-zinc-900/30 transition-colors">
                            <TableCell className="font-medium text-zinc-200">{u.name}</TableCell>
                            <TableCell className="text-zinc-400">{u.email}</TableCell>
                            <TableCell className="text-zinc-500 italic">
                              {u.id === user.id ? 'Tú (Usuario Actual)' : 'Sin comentarios'}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar / Profile Settings */}
          <div className="space-y-8">
            <Card className="border-zinc-800 bg-zinc-950/40 backdrop-blur-xl sticky top-8">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-zinc-400" />
                  <CardTitle className="text-white">Cambiar Contraseña</CardTitle>
                </div>
                <CardDescription className="text-zinc-400">Actualiza tu seguridad</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleChangePassword} className="space-y-4">
                  {pwdMessage.text && (
                    <div className={`p-3 text-sm font-medium rounded-lg text-center ${
                      pwdMessage.type === 'success' 
                        ? 'text-emerald-400 bg-emerald-400/10 border border-emerald-400/20' 
                        : 'text-red-400 bg-red-400/10 border border-red-400/20'
                    }`}>
                      {pwdMessage.text}
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword" className="text-zinc-300">Contraseña Actual</Label>
                    <Input 
                      id="currentPassword" 
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      className="bg-zinc-900/50 border-zinc-800 text-white placeholder:text-zinc-500 focus-visible:ring-emerald-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword" className="text-zinc-300">Nueva Contraseña</Label>
                    <Input 
                      id="newPassword" 
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={6}
                      className="bg-zinc-900/50 border-zinc-800 text-white placeholder:text-zinc-500 focus-visible:ring-emerald-500"
                    />
                  </div>
                  <Button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white transition-colors">
                    Actualizar
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
          
        </div>
      </div>
    </div>
  );
}
