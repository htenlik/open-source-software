import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";
import { BarChart3, Code2, Users, Zap } from "lucide-react";
import { User } from "../../types/auth";

interface AuthScreenProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (email: string, password: string, name: string, role: User["role"]) => Promise<void>;
}

export function AuthScreen({ onLogin, onRegister }: AuthScreenProps) {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");

  const handleQuickLogin = async (role: "admin" | "expert" | "non-expert") => {
    const credentials = {
      admin: { email: "admin@ossquality.com", password: "demo" },
      expert: { email: "expert@ossquality.com", password: "demo" },
      "non-expert": { email: "user@ossquality.com", password: "demo" },
    };
    
    await onLogin(credentials[role].email, credentials[role].password);
  };

  return (
    <div className="min-h-screen bg-[#f4f1ea] flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Left Side - Branding */}
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-[#556b2f] rounded-xl shadow-lg">
              <BarChart3 className="size-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl text-[#2e352a]">
                OSS Quality Assessment
              </h1>
              <p className="text-muted-foreground mt-1">
                Industry-standard evaluation framework
              </p>
            </div>
          </div>

          <div className="space-y-4 bg-white/70 backdrop-blur-sm p-6 rounded-lg border">
            <h2 className="text-xl">Platform Features</h2>
            
            <div className="flex items-start gap-3">
              <div className="p-2 bg-[#e6e2d3] rounded-lg">
                <BarChart3 className="size-5 text-[#556b2f]" />
              </div>
              <div>
                <h3 className="font-medium">Evaluate OSS Projects</h3>
                <p className="text-sm text-muted-foreground">
                  Compare open source projects using established quality models like OpenBRR, SQO-OSS, and QSOS
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-[#e6e2d3] rounded-lg">
                <Code2 className="size-5 text-[#556b2f]" />
              </div>
              <div>
                <h3 className="font-medium">Create Custom Models</h3>
                <p className="text-sm text-muted-foreground">
                  Define your own quality models using DSL or visual editor tailored to your needs
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-[#e6e2d3] rounded-lg">
                <Users className="size-5 text-[#556b2f]" />
              </div>
              <div>
                <h3 className="font-medium">Personal Workspace</h3>
                <p className="text-sm text-muted-foreground">
                  Save and manage your custom models, evaluation history, and results
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Auth Forms */}
        <Card>
          <CardHeader>
            <CardTitle>Welcome</CardTitle>
            <CardDescription>
              Sign in to access your workspace or create a new account
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Quick Demo Login */}



            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "login" | "register")}>
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>
              
              <TabsContent value="login">
                <LoginForm
                  onLogin={onLogin}
                  onSwitchToRegister={() => setActiveTab("register")}
                />
              </TabsContent>
              
              <TabsContent value="register">
                <RegisterForm
                  onRegister={onRegister}
                  onSwitchToLogin={() => setActiveTab("login")}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
