import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FlaskConical, LogIn, UserPlus, KeyRound } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Auth() {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast({ title: "登录失败", description: error.message, variant: "destructive" });
    } else {
      navigate("/");
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
        emailRedirectTo: window.location.origin,
      },
    });
    setLoading(false);
    if (error) {
      toast({ title: "注册失败", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "注册成功", description: "请检查邮箱确认链接后登录。" });
      setMode("login");
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast({ title: "发送失败", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "已发送", description: "请检查邮箱中的重置链接。" });
      setMode("login");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
            <FlaskConical className="w-7 h-7 text-primary-foreground" />
          </div>
          <CardTitle className="text-xl">科技项目管理平台</CardTitle>
          <CardDescription>中色卢安夏铜业有限公司</CardDescription>
        </CardHeader>
        <CardContent>
          {mode === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">邮箱</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="请输入邮箱" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">密码</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="请输入密码" />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                <LogIn className="w-4 h-4 mr-2" />
                {loading ? "登录中..." : "登录"}
              </Button>
              <div className="flex justify-between text-sm">
                <button type="button" onClick={() => setMode("forgot")} className="text-primary hover:underline">
                  忘记密码？
                </button>
                <button type="button" onClick={() => setMode("signup")} className="text-primary hover:underline">
                  注册账号
                </button>
              </div>
            </form>
          )}

          {mode === "signup" && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">姓名</Label>
                <Input id="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required placeholder="请输入姓名" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email2">邮箱</Label>
                <Input id="email2" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="请输入邮箱" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password2">密码</Label>
                <Input id="password2" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="至少6位密码" />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                <UserPlus className="w-4 h-4 mr-2" />
                {loading ? "注册中..." : "注册"}
              </Button>
              <div className="text-center text-sm">
                <button type="button" onClick={() => setMode("login")} className="text-primary hover:underline">
                  已有账号？去登录
                </button>
              </div>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email3">邮箱</Label>
                <Input id="email3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="请输入注册邮箱" />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                <KeyRound className="w-4 h-4 mr-2" />
                {loading ? "发送中..." : "发送重置链接"}
              </Button>
              <div className="text-center text-sm">
                <button type="button" onClick={() => setMode("login")} className="text-primary hover:underline">
                  返回登录
                </button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
