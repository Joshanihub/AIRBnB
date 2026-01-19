import Link from 'next/link';
import { Wifi, Dumbbell, Wind, Utensils, Flame, ArrowRight, Compass, Anchor, MapPin, Star } from 'lucide-react';

const services = [
  { name: 'High-Speed WiFi', icon: <Wifi className="w-5 h-5" /> },
  { name: 'Private Gym', icon: <Dumbbell className="w-5 h-5" /> },
  { name: 'Climate Control', icon: <Wind className="w-5 h-5" /> },
  { name: 'Fine Dining', icon: <Utensils className="w-5 h-5" /> },
  { name: 'BBQ Area', icon: <Flame className="w-5 h-5" /> },
];

const featuredExperiences = [
  { id: 1, name: 'Maasai Mara Safari', category: 'Safari', price: 450, rating: 4.9, image: 'https://images.unsplash.com/photo-1516422317184-268504999c4d', duration: '3 Days' },
  { id: 2, name: 'Diani Scuba Diving', category: 'Water Sport', price: 120, rating: 4.8, image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5', duration: '4 Hours' },
  { id: 3, name: 'Lamu Dhow Sunset', category: 'Tour', price: 75, rating: 5.0, image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48', duration: '2 Hours' },
];

export default function HomePage() {
  return (
    <div className="w-full overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[80vh] md:h-[95vh] w-full flex items-center justify-center bg-bnb-dark overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1493809842364-78817add7ffb")' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-bnb-dark/70 via-bnb-dark/40 to-bnb-dark/90" />
        
        <div className="relative z-10 text-center px-4 sm:px-6 max-w-5xl pt-20 pb-12">
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold mb-6 sm:mb-8 text-bnb-cream tracking-tighter leading-[1.1] md:leading-[0.9]">
            Stay & <span className="text-bnb-accent">Explore</span> <br /> Without Limits
          </h1>
          <p className="text-base sm:text-lg md:text-xl mb-8 sm:mb-12 text-bnb-silver/80 font-medium max-w-2xl mx-auto leading-relaxed">
            From hand-picked coastal retreats to breathtaking African safaris.
            Experience the world in a whole new way.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            <Link href="/rooms" className="btn-primary w-full sm:w-auto px-12 group">
              Explore Stays
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link href="#experiences" className="btn-glass w-full sm:w-auto px-12">
              Discovery Activities
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Experiences Section */}
      <section id="experiences" className="py-24 px-6 sm:px-10 lg:px-16 xl:px-20 max-w-[1400px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div>
            <div className="flex items-center gap-3 text-bnb-accent font-bold uppercase tracking-[0.2em] text-[10px] mb-4">
               <Compass className="w-4 h-4" />
               Curated Experiences
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-bnb-cream tracking-tighter">Beyond the Four Walls</h2>
          </div>
          <Link href="/experiences" className="text-bnb-accent font-bold hover:text-bnb-cream transition-colors text-sm uppercase tracking-widest border-b-2 border-bnb-accent/20 pb-1">
             View all activities —
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredExperiences.map((exp) => (
            <div key={exp.id} className="group cursor-pointer">
              <div className="relative h-[450px] rounded-[32px] overflow-hidden mb-6">
                <img
                  src={exp.image}
                  alt={exp.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark via-transparent to-transparent opacity-60" />
                <div className="absolute top-6 left-6 flex gap-2">
                  <div className="px-4 py-1.5 bg-black/40 backdrop-blur-md rounded-full border border-white/10 text-[10px] font-bold text-bnb-cream uppercase tracking-widest">
                    {exp.category}
                  </div>
                </div>
                <div className="absolute bottom-8 left-8 right-8">
                  <div className="flex items-center gap-2 text-bnb-accent mb-2">
                    <Star className="w-4 h-4 fill-bnb-accent" />
                    <span className="text-xs font-bold text-bnb-cream">{exp.rating}</span>
                  </div>
                  <h3 className="text-2xl font-bold text-bnb-cream mb-2">{exp.name}</h3>
                  <div className="flex items-center justify-between">
                    <p className="text-bnb-silver/60 text-sm">{exp.duration}</p>
                    <p className="text-bnb-cream font-bold">From ${exp.price}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Philosophy & Services (Original Section Preserved & Localized) */}
      <section className="py-20 md:py-32 px-4 sm:px-10 lg:px-16 xl:px-20 max-w-[1400px] mx-auto border-t border-white/5">
        <div className="grid lg:grid-cols-2 gap-16 md:gap-24 items-center">
          <div className="space-y-8 md:space-y-10">
            <div>
              <h2 className="text-3xl sm:text-4xl md:text-6xl font-bold text-bnb-cream tracking-tighter leading-tight mb-6">
                Refined Hospitality <br /> Without Compromise
              </h2>
              <div className="w-20 h-1.5 bg-bnb-accent rounded-full" />
            </div>
            
            <div className="space-y-4 md:space-y-6">
              <p className="text-bnb-silver/60 text-base md:text-lg leading-relaxed">
                Our coastal retreats offer more than just a place to sleep. We balance raw
                natural beauty with modern, high-end design principles.
              </p>
            </div>
          </div>
          
          <div className="glass-panel p-8 md:p-16 rounded-[32px] md:rounded-[40px] relative">
            <h3 className="text-xl md:text-2xl font-bold mb-8 md:mb-12 text-bnb-cream tracking-tight">Included Experience</h3>
            <div className="space-y-6 md:space-y-8">
              {services.map((service) => (
                <div key={service.name} className="flex items-center justify-between group">
                  <div className="flex items-center gap-4 md:gap-6">
                    <div className="w-10 h-10 md:w-12 md:h-12 glass-card-premium flex items-center justify-center text-bnb-accent group-hover:bg-bnb-accent group-hover:text-bnb-cream transition-all duration-500">
                      {service.icon}
                    </div>
                    <span className="text-sm md:text-base font-bold text-bnb-silver group-hover:text-bnb-cream transition-colors">
                      {service.name}
                    </span>
                  </div>
                  <div className="w-1.5 h-1.5 rounded-full bg-white/10 group-hover:bg-bnb-accent transition-colors" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
