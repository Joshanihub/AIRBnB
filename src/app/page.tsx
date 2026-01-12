import Link from 'next/link';
import { Wifi, Dumbbell, Wind, Utensils, Flame } from 'lucide-react';

const services = [
  { name: 'WiFi', icon: <Wifi className="w-6 h-6" /> },
  { name: 'Gym', icon: <Dumbbell className="w-6 h-6" /> },
  { name: 'AC', icon: <Wind className="w-6 h-6" /> },
  { name: 'Bar & Restaurant', icon: <Utensils className="w-6 h-6" /> },
  { name: 'BBQ', icon: <Flame className="w-6 h-6" /> },
];

export default function HomePage() {
  return (
    <div className="w-full">
      {/* Hero Section - Edge to Edge */}
      <section className="relative h-[90vh] w-full flex items-center justify-center bg-dark overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-1000 hover:scale-105"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1493809842364-78817add7ffb")' }}
        />
        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-dark/40 backdrop-brightness-75" />
        
        <div className="relative z-10 text-center px-6 max-w-4xl">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-primary tracking-tighter leading-tight">
            Your Perfect <br /> Getaway Awaits
          </h1>
          <p className="text-xl md:text-2xl mb-10 text-primary/90 font-medium">
            Experience luxury and comfort in our hand-picked coastal retreats.
          </p>
          <Link 
            href="/rooms" 
            className="bg-accent text-primary px-10 py-4 rounded-full font-bold text-lg transition-all duration-300 hover:bg-dark hover:shadow-2xl hover:shadow-accent/20 active:scale-95 inline-block"
          >
            Check Availability
          </Link>
        </div>
      </section>

      {/* Description & Services - Contained with breathing room */}
      <section className="py-24 px-6 sm:px-10 lg:px-16 xl:px-20 max-w-[1600px] mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <h2 className="text-4xl md:text-5xl font-bold text-text-main tracking-tight">
              Experience the Best <br /> Hospitality in Town
            </h2>
            <p className="text-text-main/70 text-lg leading-relaxed max-w-xl">
              Our BnB offers a unique blend of comfort, style, and hospitality. 
              Whether you're traveling for business or leisure, we provide the 
              perfect environment for you to relax and enjoy your stay.
            </p>
            <p className="text-text-main/70 text-lg leading-relaxed max-w-xl">
              Located in a prime area, you'll have easy access to local attractions 
              while enjoying the peace and quiet of our well-appointed rooms.
            </p>
          </div>
          
          <div className="glass-card p-10 md:p-12">
            <h3 className="text-2xl font-bold mb-8 text-text-main">Premium Services</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {services.map((service) => (
                <div key={service.name} className="flex items-center gap-4 group">
                  <div className="w-12 h-12 glass rounded-xl flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-primary transition-all duration-300">
                    {service.icon}
                  </div>
                  <span className="font-bold text-text-main group-hover:text-accent transition-colors">
                    {service.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
