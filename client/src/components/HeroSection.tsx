import { Button } from "@/components/ui/button";
import { MapPin, Clock, Shield } from "lucide-react";
import heroImage from "@assets/generated_images/Campus_auto_booking_hero_8d37a96f.png";

export default function HeroSection() {
  const handleBookNow = () => {
    console.log('Book now clicked');
  };

  return (
    <div className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Background Image with Dark Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/50 to-black/70"></div>
      </div>
      
      {/* Content */}
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
          Smart Auto Booking
          <span className="block text-primary">for MBU Campus</span>
        </h1>
        
        <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
          Book your ride instantly to Tirupati, railway stations, malls and more. 
          Real-time tracking, transparent pricing, and reliable service for students.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Button 
            size="lg" 
            className="text-lg px-8 py-6 bg-primary hover:bg-primary/90 text-white"
            onClick={handleBookNow}
            data-testid="button-book-now"
          >
            Book Your Ride Now
          </Button>
          <Button 
            size="lg" 
            variant="outline" 
            className="text-lg px-8 py-6 text-white border-white/30 hover:bg-white/10 backdrop-blur-sm"
            data-testid="button-become-driver"
          >
            Become a Driver
          </Button>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
          <div className="bg-white/10 backdrop-blur-sm rounded-md p-6 text-white">
            <MapPin className="w-8 h-8 text-primary mb-4 mx-auto" />
            <h3 className="font-semibold mb-2">Real-time Tracking</h3>
            <p className="text-sm text-white/80">Track your auto's location live and get accurate arrival times</p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-md p-6 text-white">
            <Clock className="w-8 h-8 text-primary mb-4 mx-auto" />
            <h3 className="font-semibold mb-2">Quick Booking</h3>
            <p className="text-sm text-white/80">Book instantly or schedule for peak festival times</p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-md p-6 text-white">
            <Shield className="w-8 h-8 text-primary mb-4 mx-auto" />
            <h3 className="font-semibold mb-2">Fair Pricing</h3>
            <p className="text-sm text-white/80">Transparent fare estimation with no hidden charges</p>
          </div>
        </div>
      </div>
    </div>
  );
}