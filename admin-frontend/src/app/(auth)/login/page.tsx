'use client';

import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await apiClient.post('/api/v1/admin/auth/login', { email, password });
      const respData = response.data || (response as any);
      const token = respData?.token || respData?.access_token;
      
      if (response.data?.require_2fa) {
        localStorage.setItem('admin_temp_token', response.data.temp_token);
        router.push('/verify-2fa');
      } else if (token) {
        localStorage.setItem('admin_access_token', token);
        document.cookie = `admin_token=${encodeURIComponent(token)}; path=/; max-age=86400; SameSite=Lax;`;
        toast.success('Logged in successfully');
        router.push('/');
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.message || 'Login failed');
      } else {
        toast.error('Login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-muted/40">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">YOCAR Admin</CardTitle>
          <CardDescription>Enter your email and password to login</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button type="submit" className="w-full bg-[#0066FF] hover:bg-blue-700 font-bold" disabled={loading}>
              {loading ? 'Logging in...' : 'Log In'}
            </Button>

            <div className="w-full pt-3 border-t border-slate-100 text-center">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Quick Role Demo Login
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('admin@YOCAR.com');
                    setPassword('Admin@123!');
                  }}
                  className="px-2 py-1.5 text-[11px] font-bold rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                >
                  Super Admin
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('busvendor@YOCAR.com');
                    setPassword('Vendor@123!');
                  }}
                  className="px-2 py-1.5 text-[11px] font-bold rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                >
                  Bus Vendor
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('hotelmanager@YOCAR.com');
                    setPassword('Vendor@123!');
                  }}
                  className="px-2 py-1.5 text-[11px] font-bold rounded-lg bg-purple-50 text-purple-600 hover:bg-purple-100 transition-colors"
                >
                  Hotel Mgr
                </button>
              </div>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
