import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AuthDialog } from "@/components/AuthDialog";
import { Camera, BarChart3, Target, Users, Smartphone, Utensils } from "lucide-react";

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-green-50">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between">
          <div className="flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-primary">
              <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
              <path d="M8.5 8.5v.01" />
              <path d="M16 15.5v.01" />
              <path d="M12 12v.01" />
              <path d="M11 17v.01" />
              <path d="M7 14v.01" />
            </svg>
            <h1 className="font-bold text-xl text-brand-primary">NutriSnap</h1>
          </div>
          
          <div className="flex items-center space-x-2">
            <AuthDialog
              trigger={
                <Button variant="outline" size="sm">
                  Sign In
                </Button>
              }
            />
            <AuthDialog
              defaultTab="signup"
              trigger={
                <Button size="sm" className="bg-brand-primary hover:bg-brand-primary/80">
                  Get Started
                </Button>
              }
            />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-24 md:py-32">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl mb-6">
            Track Your Nutrition
            <span className="block text-brand-primary">The Smart Way</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Snap photos of your meals, scan barcodes, and get instant nutrition insights. 
            Make healthier choices with AI-powered food recognition and personalized recommendations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <AuthDialog
              defaultTab="signup"
              trigger={
                <Button size="lg" className="bg-brand-primary hover:bg-brand-primary/80 text-lg px-8 py-6">
                  🚀 Start Tracking Free
                </Button>
              }
            />
            <AuthDialog
              trigger={
                <Button variant="outline" size="lg" className="text-lg px-8 py-6">
                  Sign In
                </Button>
              }
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container py-24 bg-white/50">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Everything You Need to Stay Healthy</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our comprehensive nutrition tracking platform makes it easy to monitor your health goals
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="text-center">
                <div className="w-12 h-12 bg-brand-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Camera className="h-6 w-6 text-brand-primary" />
                </div>
                <CardTitle>Smart Photo Recognition</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  Snap a photo of your meal and get instant nutrition analysis using advanced AI technology
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="text-center">
                <div className="w-12 h-12 bg-brand-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-6 w-6 text-brand-secondary" />
                </div>
                <CardTitle>Detailed Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  Track macros, calories, and nutrients with beautiful charts and personalized insights
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="text-center">
                <div className="w-12 h-12 bg-brand-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="h-6 w-6 text-brand-accent" />
                </div>
                <CardTitle>Goal Setting</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  Set personalized nutrition goals and track your progress towards a healthier lifestyle
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="text-center">
                <div className="w-12 h-12 bg-brand-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Smartphone className="h-6 w-6 text-brand-primary" />
                </div>
                <CardTitle>Barcode Scanner</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  Quickly add packaged foods by scanning barcodes for instant nutrition information
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="text-center">
                <div className="w-12 h-12 bg-brand-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Utensils className="h-6 w-6 text-brand-secondary" />
                </div>
                <CardTitle>Meal Planning</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  Get personalized meal recommendations based on your dietary preferences and goals
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="text-center">
                <div className="w-12 h-12 bg-brand-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-6 w-6 text-brand-accent" />
                </div>
                <CardTitle>Community Support</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  Connect with like-minded individuals on their health journey for motivation and tips
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-24">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Health?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of users who are already achieving their nutrition goals with NutriSnap
          </p>
          <AuthDialog
            defaultTab="signup"
            trigger={
              <Button size="lg" className="bg-brand-primary hover:bg-brand-primary/80 text-lg px-8 py-6">
                Start Your Journey Today
              </Button>
            }
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 border-t">
        <div className="container py-12">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-primary">
                <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
                <path d="M8.5 8.5v.01" />
                <path d="M16 15.5v.01" />
                <path d="M12 12v.01" />
                <path d="M11 17v.01" />
                <path d="M7 14v.01" />
              </svg>
              <h3 className="font-bold text-brand-primary">NutriSnap</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 NutriSnap. Helping you achieve your nutrition goals, one meal at a time.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
