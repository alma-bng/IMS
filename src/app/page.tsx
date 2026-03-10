import { Button } from "@/components/ui/button";
import { Boxes, BrainCircuit, ShoppingCart, ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function LandingPage() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'landing-hero');

  return (
    <div className="dark">
      <div className="flex flex-col min-h-screen bg-background text-foreground">
        {/* Header */}
        <header className="px-4 lg:px-6 h-16 flex items-center border-b sticky top-0 z-20 bg-background/80 backdrop-blur-sm">
          <Link href="/" className="flex items-center">
            <Image src="/assets/IMS_LOGO.png" alt="IMS Logo" width={80} height={80} />
          </Link>
          <nav className="ml-auto items-center flex gap-4 sm:gap-6">
            <Link href="#features" className="text-sm font-medium hover:underline underline-offset-4 hidden sm:block">
              Features
            </Link>
            <Link href="#" className="text-sm font-medium hover:underline underline-offset-4 hidden sm:block">
              Pricing
            </Link>
            <Button asChild variant="outline">
              <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild>
              <Link href="/login">Get Started</Link>
            </Button>
          </nav>
        </header>

        <main className="flex-1">
          {/* Hero Section */}
          <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48">
            <div className="container px-4 md:px-6">
              <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
                <div className="flex flex-col justify-center space-y-4">
                  <div className="space-y-2">
                    <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                      The Ultimate Inventory Management System for Kenyan Businesses
                    </h1>
                    <p className="max-w-[600px] text-muted-foreground md:text-xl">
                      Streamline your operations, from stock tracking to point-of-sale, all tailored for the Kenyan market and powered by intelligent AI insights.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 min-[400px]:flex-row">
                    <Button asChild size="lg">
                      <Link href="/login">
                        Get Started Free
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </Link>
                    </Button>
                  </div>
                </div>
                {heroImage && (
                  <Image
                    src={heroImage.imageUrl}
                    width="600"
                    height="400"
                    alt={heroImage.description}
                    className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last"
                    data-ai-hint={heroImage.imageHint}
                  />
                )}
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-background">
            <div className="container px-4 md:px-6">
              <div className="flex flex-col items-center justify-center space-y-4 text-center">
                <div className="space-y-2">
                  <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm">Key Features</div>
                  <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Everything You Need to Succeed</h2>
                  <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                    Our IMS is packed with powerful features to help you manage your business more efficiently and make smarter decisions.
                  </p>
                </div>
              </div>
              <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 pt-12">
                <div className="grid gap-1 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary mb-4">
                    <Boxes className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <h3 className="text-xl font-bold">Inventory Management</h3>
                  <p className="text-muted-foreground">
                    Keep track of your stock levels in real-time. Add, edit, and manage products with ease.
                  </p>
                </div>
                <div className="grid gap-1 text-center">
                   <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary mb-4">
                    <ShoppingCart className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <h3 className="text-xl font-bold">Point of Sale (POS)</h3>
                  <p className="text-muted-foreground">
                    A simple and intuitive POS interface to handle customer transactions smoothly.
                  </p>
                </div>
                <div className="grid gap-1 text-center">
                   <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary mb-4">
                    <BrainCircuit className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <h3 className="text-xl font-bold">AI-Powered Insights</h3>
                  <p className="text-muted-foreground">
                    Leverage AI for smart reordering suggestions, sales forecasting, and business summaries.
                  </p>
                </div>
              </div>
            </div>
          </section>

           {/* CTA Section */}
          <section className="w-full py-12 md:py-24 lg:py-32">
              <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
                  <div className="space-y-3">
                      <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight">Ready to Transform Your Business?</h2>
                      <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                          Take control of your inventory and unlock new growth opportunities.
                      </p>
                  </div>
                  <div className="mx-auto w-full max-w-sm space-y-2">
                       <Button asChild size="lg" className="w-full">
                          <Link href="/login">
                            Start Your Free Trial
                          </Link>
                        </Button>
                  </div>
              </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
          <p className="text-xs text-muted-foreground">&copy; 2024 IMS. All rights reserved.</p>
          <nav className="sm:ml-auto flex gap-4 sm:gap-6">
            <Link href="#" className="text-xs hover:underline underline-offset-4">
              Terms of Service
            </Link>
            <Link href="#" className="text-xs hover:underline underline-offset-4">
              Privacy
            </Link>
          </nav>
        </footer>
      </div>
    </div>
  );
}
