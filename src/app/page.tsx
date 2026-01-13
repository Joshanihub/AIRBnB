import Link from 'next/link';
import { Wifi, Dumbbell, Wind, Utensils, Flame, ArrowRight } from 'lucide-react';

const services = [
  { name: 'High-Speed WiFi', icon: <Wifi className="w-5 h-5" /> },
  { name: 'Private Gym', icon: <Dumbbell className="w-5 h-5" /> },
  { name: 'Climate Control', icon: <Wind className="w-5 h-5" /> },
  { name: 'Fine Dining', icon: <Utensils className="w-5 h-5" /> },
  { name: 'BBQ Area', icon: <Flame className="w-5 h-5" /> },
];

export default function HomePage() {
  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative h-[95vh] w-full flex items-center justify-center bg-bnb-dark overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1493809842364-78817add7ffb")' }}
        />
        {/* Dark overlay for contrast & readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-bnb-dark/60 via-bnb-dark/40 to-bnb-dark/90" />
        
        <div className="relative z-10 text-center px-6 max-w-5xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent text-xs font-bold uppercase tracking-widest mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-bnb-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-bnb-accent"></span>
            </span>
            Available for Booking
          </div>
          <h1 className="text-6xl md:text-8xl font-bold mb-8 text-bnb-cream tracking-tighter leading-[0.9] animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
            Escape to <br /> <span className="text-bnb-accent">Coastal</span> Luxury
          </h1>
          <p className="text-lg md:text-xl mb-12 text-bnb-silver/80 font-medium max-w-2xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-200">
            Hand-picked retreats designed for the modern traveler. Experience comfort, 
            privacy, and world-class hospitality in every stay.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-in fade-in slide-in-from-bottom-16 duration-1000 delay-300">
            <Link 
              href="/rooms" 
              className="btn-primary px-12 group"
            >
              Explore Rooms
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              href="/reviews" 
              className="btn-glass px-12"
            >
              Guest Stories
            </Link>
          </div>
        </div>
      </section>

      {/* Philosophy & Services */}
      <section className="py-32 px-6 sm:px-10 lg:px-16 xl:px-20 max-w-[1400px] mx-auto">
        <div className="grid lg:grid-cols-2 gap-24 items-center">
          <div className="space-y-10">
            <div>
              <h2 className="text-4xl md:text-6xl font-bold text-bnb-cream tracking-tighter leading-tight mb-6">
                Refined Hospitality <br /> Without Compromise
              </h2>
              <div className="w-20 h-1.5 bg-bnb-accent rounded-full" />
            </div>
            
            <div className="space-y-6">
              <p className="text-bnb-silver/60 text-lg leading-relaxed">
                Our coastal retreats offer more than just a place to sleep. We've 
                curated every corner to balance raw natural beauty with modern, 
                high-end design principles.
              </p>
              <p className="text-bnb-silver/60 text-lg leading-relaxed">
                Whether you're seeking a focused work environment or a quiet 
                disconnect, our properties provide the perfect canvas for your 
                ideal experience.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 pt-4">
              <div>
                <p className="text-4xl font-bold text-bnb-cream mb-1">98%</p>
                <p className="text-xs uppercase tracking-widest text-bnb-silver/40 font-bold">Guest Satisfaction</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-bnb-cream mb-1">12+</p>
                <p className="text-xs uppercase tracking-widest text-bnb-silver/40 font-bold">Luxury Suites</p>
              </div>
            </div>
          </div>
          
          <div className="glass-panel p-10 md:p-16 rounded-[40px] relative">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-bnb-accent/10 blur-3xl rounded-full" />
            <h3 className="text-2xl font-bold mb-12 text-bnb-cream tracking-tight">Included Experience</h3>
            <div className="space-y-8">
              {services.map((service) => (
                <div key={service.name} className="flex items-center justify-between group">
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 glass-card-premium flex items-center justify-center text-bnb-accent group-hover:bg-bnb-accent group-hover:text-bnb-cream transition-all duration-500">
                      {service.icon}
                    </div>
                    <span className="font-bold text-bnb-silver group-hover:text-bnb-cream transition-colors">
                      {service.name}
                    </span>
                  </div>
                  <div className="w-1.5 h-1.5 rounded-full bg-white/10 group-hover:bg-bnb-accent transition-colors" />
                </div>
              ))}
            </div>
            
            <Link href="/rooms" className="mt-16 block text-center text-sm font-bold text-bnb-accent hover:text-bnb-cream transition-colors uppercase tracking-widest">
              View all amenities —
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
