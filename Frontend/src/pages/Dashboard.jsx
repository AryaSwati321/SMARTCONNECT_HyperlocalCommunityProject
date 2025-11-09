// src/pages/HomePage.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from 'react-router-dom';

export default function HomePage() {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* ---------- Data arrays ---------- */
  const puneCities = [
    "Pune City",
    "Pimpri-Chinchwad",
    "Hinjewadi",
    "Kharadi",
    "Viman Nagar",
    "Koregaon Park",
    "Baner",
    "Aundh",
    "Wakad",
    "Hadapsar",
    "Kothrud",
    "Warje",
    "Katraj",
    "Bhosari",
    "Nigdi",
    "Akurdi",
    "Ravet",
    "Chakan",
    "Talegaon",
    "Dehu Road",
    "Lonavala",
    "Khandala"
  ];

  const serviceCategories = [
    { name: "Salon & Spa", icon: "💇", bg: "bg-gradient-to-br from-pink-50 to-rose-100", color: "text-pink-600" },
    { name: "Handyman Services", icon: "🔧", bg: "bg-gradient-to-br from-blue-50 to-cyan-100", color: "text-blue-600" },
    { name: "Appliance Repair", icon: "🔌", bg: "bg-gradient-to-br from-green-50 to-emerald-100", color: "text-green-600" },
    { name: "Cleaning & Pest Control", icon: "🧹", bg: "bg-gradient-to-br from-purple-50 to-violet-100", color: "text-purple-600" },
    { name: "Mosquito & Safety Net", icon: "🦟", bg: "bg-gradient-to-br from-yellow-50 to-amber-100", color: "text-yellow-600" },
    { name: "Movers & Storage", icon: "🚚", bg: "bg-gradient-to-br from-indigo-50 to-blue-100", color: "text-indigo-600" },
    { name: "Renovation & Fabrication", icon: "🏗️", bg: "bg-gradient-to-br from-orange-50 to-red-100", color: "text-orange-600" },
    { name: "Painting, Wall Makeover", icon: "🎨", bg: "bg-gradient-to-br from-teal-50 to-cyan-100", color: "text-teal-600" }
  ];

  const featuredServices = [
    { name: "Full House Cleaning", price: "Starts at just ₹499", popular: true, image: "🧹", rating: "4.8", reviews: "2.4K", description: "Complete home cleaning with eco-friendly products" },
    { name: "Plumbing Services", price: "Starts at just ₹399", popular: true, image: "🔧", rating: "4.7", reviews: "1.8K", description: "Expert plumbing solutions for all your needs" },
    { name: "Carpentry Work", price: "Starts at ₹599", popular: true, image: "🪚", rating: "4.9", reviews: "1.2K", description: "Professional carpentry and furniture work" }
  ];

  const mostBookedServices = [
    { name: "Leak Repair", icon: "💧", time: "30 mins" },
    { name: "Bathroom Cleaning", icon: "🚿", time: "2 hours" },
    { name: "Gas Stove Repair", icon: "🔥", time: "1 hour" },
    { name: "Lock Repair", icon: "🔒", time: "45 mins" },
    { name: "Instant Glow Facial", icon: "✨", time: "1 hour" },
    { name: "De-tan Treatment", icon: "☀️", time: "1.5 hours" },
    { name: "Mani Pedi", icon: "💅", time: "2 hours" },
    { name: "Full Body Waxing", icon: "✂️", time: "1.5 hours" },
    { name: "Threading", icon: "👁️", time: "30 mins" },
    { name: "AC Repair", icon: "❄️", time: "2 hours" }
  ];

  const cleaningServices = [
    { name: "Full Home Cleaning", icon: "🏠", price: "₹499" },
    { name: "Bathroom Cleaning", icon: "🚽", price: "₹299" },
    { name: "Sofa & Carpet Cleaning", icon: "🛋️", price: "₹399" },
    { name: "Pest Control", icon: "🐀", price: "₹799" },
    { name: "Termite Control", icon: "🐜", price: "₹999" }
  ];

  const applianceServices = [
    { name: "AC Repair Service", icon: "❄️", price: "₹499" },
    { name: "Chimney Repair", icon: "💨", price: "₹399" },
    { name: "Washing Machine Repair", icon: "👕", price: "₹449" },
    { name: "Refrigerator Repair", icon: "🍎", price: "₹499" },
    { name: "Microwave Repair", icon: "🔥", price: "₹349" }
  ];

  const renovationServices = [
    { name: "Home Renovation", description: "Complete home makeover", image: "🏡", starting: "₹50,000" },
    { name: "Bathroom Renovation", description: "Modern bathroom upgrades", image: "🚿", starting: "₹25,000" },
    { name: "Kitchen Renovation", description: "Kitchen remodeling", image: "👨‍🍳", starting: "₹35,000" }
  ];

  const blogPosts = [
    { title: "How to Detect Hidden Plumbing Leaks Early", description: "Hidden plumbing leaks waste water, raise bills, and cause costly damage. Learn warning signs, checks, and fixes before it's too late.", date: "Sep 27, 2025", readTime: "6 min read", category: "Home Maintenance", image: "🔧", popular: true },
    { title: "Transform Your Living Room Walls into Art with AI", description: "Revamp your living room walls with AI. Create stunning, personalized art in seconds using text prompts and bring your style to life.", date: "Sep 5, 2025", readTime: "6 min read", category: "Interior Design", image: "🎨", popular: true },
    { title: "Smart Home Maintenance Tips for 2024", description: "Discover the latest smart home maintenance strategies to keep your home in perfect condition throughout the year.", date: "Sep 4, 2025", readTime: "5 min read", category: "Home Tips", image: "🏠", popular: false }
  ];

  const stats = [
    { number: "50K+", label: "Happy Customers", icon: "😊" },
    { number: "200+", label: "Cities Covered", icon: "🏙️" },
    { number: "4.8/5", label: "Customer Rating", icon: "⭐" },
    { number: "24/7", label: "Customer Support", icon: "🎧" }
  ];

  const testimonials = [
    { name: "Priya Sharma", location: "Pune", rating: 5, comment: "Excellent service! The cleaning team was professional and thorough. My home has never been cleaner!", service: "Home Cleaning" },
    { name: "Rahul Verma", location: "Bangalore", rating: 5, comment: "Quick and efficient plumbing service. Fixed my leaking tap in no time. Highly recommended!", service: "Plumbing" },
    { name: "Anita Patel", location: "Mumbai", rating: 5, comment: "The carpenter did an amazing job with our custom furniture. Perfect craftsmanship!", service: "Carpentry" }
  ];

  const renderStars = (rating) => {
    return "⭐".repeat(rating);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Professional Header */}
      <header
        className={`fixed w-full top-0 z-50 transition-all duration-300 ${
          isScrolled ? "bg-white/95 backdrop-blur-md shadow-lg" : "bg-white"
        }`}
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-8">
              <h1 className="text-2xl font-bold text-blue-800 flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white">
                  <span className="font-bold">HT</span>
                </div>
                HomeTriangle
              </h1>
              <nav className="hidden lg:flex gap-8">
                {["Services", "Blog", "About", "Contact"].map((item) => (
                  <a
                    key={item}
                    href={`#${item.toLowerCase()}`}
                    className={`font-medium transition-all hover:scale-105 ${
                      isScrolled ? "text-gray-700 hover:text-blue-600" : "text-gray-700 hover:text-blue-600"
                    }`}
                  >
                    {item}
                  </a>
                ))}
              </nav>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate("/login")}
                className="px-4 py-2 font-medium text-gray-700 hover:text-blue-600 transition-colors"
              >
                Login
              </button>
              <button
                onClick={() => navigate("/register")}
                className="px-6 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-lg"
              >
                Sign Up Free
              </button>
              <Link to="/user/profile" className="px-3 py-2">My Profile</Link>

            </div>
          </div>
        </div>
      </header>

      {/* Hero Section with Professional Gradient */}
      <section className="pt-24 pb-16 bg-gradient-to-br from-blue-800 via-blue-600 to-blue-400 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
              Premium Home Services
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-300">
                Perfected
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 leading-relaxed max-w-3xl mx-auto">
              Experience premium home services with verified professionals.
              <span className="block text-white font-semibold mt-2">100% satisfaction guaranteed.</span>
            </p>


            {/* Search Section */}
            <div className="max-w-4xl mx-auto mb-12">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-2 border border-white/20">
                <div className="flex flex-col md:flex-row items-stretch gap-3">
                  <div className="flex-1 bg-white/95 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl text-gray-500">📍</span>
                      <select className="flex-1 border-none focus:ring-0 bg-transparent text-gray-700 font-semibold text-lg">
                        <option value="">Select your city</option>
                        <optgroup label="Pune Region">
                          {puneCities.map((city, index) => (
                            <option key={index} value={city}>{city}</option>
                          ))}
                        </optgroup>
                        <option>Mumbai</option>
                        <option>Bangalore</option>
                        <option>Delhi</option>
                        <option>Hyderabad</option>
                      </select>
                    </div>
                    
                  </div>

                  <div className="flex-1 bg-white/95 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl text-gray-500">🔍</span>
                      <input
                        type="text"
                        placeholder="What service do you need?"
                        className="flex-1 border-none focus:ring-0 bg-transparent text-gray-700 placeholder-gray-500 text-lg font-medium"
                      />
                    </div>
                  </div>

                  <button className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-8 py-4 rounded-xl hover:from-yellow-500 hover:to-orange-600 transition-all shadow-2xl font-bold text-lg flex items-center gap-2 min-w-[200px] justify-center">
                    <span>✨</span> Find Services
                  </button>
                </div>
              </div>
            </div>
        <button
          onClick={() => navigate('/search')}
          className="rounded-xl border p-5 text-left hover:shadow"
        >
          <div className="text-lg font-medium">🔍 Find Providers</div>
          <div className="text-sm text-gray-500">Search nearby (within 5 km) by service</div>
        </button>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-white mb-1 flex items-center justify-center gap-2">
                    <span>{stat.icon}</span>
                    {stat.number}
                  </div>
                  <div className="text-blue-200 text-sm font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Our <span className="text-blue-600">Services</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Discover comprehensive home services designed to make your life easier and your home perfect
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {serviceCategories.map((service, index) => (
              <div
                key={index}
                className={`group relative p-6 rounded-2xl transition-all duration-500 cursor-pointer hover:scale-105 hover:shadow-2xl border border-gray-100 ${service.bg}`}
              >
                <div className="text-center">
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">{service.icon}</div>
                  <h3 className={`font-bold text-lg mb-2 ${service.color} group-hover:scale-105 transition-transform`}>{service.name}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Services */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Featured <span className="text-blue-600">Services</span>
            </h2>
            <p className="text-xl text-gray-600">Most loved services by our customers</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredServices.map((service, index) => (
              <div
                key={index}
                className="group bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 border border-gray-100 overflow-hidden"
              >
                <div className="p-8">
                  <div className="text-6xl text-center mb-6 group-hover:scale-110 transition-transform duration-300">{service.image}</div>

                  <div className="text-center mb-4">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">{service.name}</h3>
                    <p className="text-gray-600 text-sm mb-4">{service.description}</p>
                  </div>

                  <div className="flex justify-between items-center mb-6">
                    <div className="text-left">
                      <div className="text-2xl font-bold text-green-600">{service.price}</div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-yellow-500">
                        <span className="text-lg">⭐</span>
                        <span className="font-bold">{service.rating}</span>
                        <span className="text-gray-500 text-sm">({service.reviews})</span>
                      </div>
                    </div>
                  </div>

                  {service.popular && (
                    <div className="flex justify-center mb-4">
                      <span className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                        🔥 Most Popular
                      </span>
                    </div>
                  )}

                  <button className="w-full bg-blue-600 text-white py-4 rounded-xl hover:bg-blue-700 transition-all font-bold text-lg shadow-lg hover:shadow-xl">
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Most Booked Services */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-900 mb-16">
            Most <span className="text-orange-600">Booked</span> Services
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {mostBookedServices.map((service, index) => (
              <div
                key={index}
                className="group text-center p-6 bg-gradient-to-br from-gray-50 to-white border-2 border-gray-100 rounded-2xl hover:border-blue-500 hover:shadow-2xl cursor-pointer transition-all duration-300 hover:scale-105"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">{service.icon}</div>
                <div className="font-bold text-gray-800 group-hover:text-blue-700 transition-colors mb-2">{service.name}</div>
                <div className="text-sm text-gray-500 bg-gray-100 rounded-full px-3 py-1 inline-block">⏱️ {service.time}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cleaning Services */}
      <section className="py-20 bg-gradient-to-br from-green-50 to-blue-50">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-900 mb-16">
            Cleaning & <span className="text-green-600">Pest Control</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {cleaningServices.map((service, index) => (
              <div
                key={index}
                className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 border border-gray-200"
              >
                <div className="flex items-center gap-4">
                  <div className="text-4xl group-hover:scale-110 transition-transform">{service.icon}</div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 text-lg group-hover:text-green-600 transition-colors">{service.name}</h3>
                    <div className="text-2xl font-bold text-green-600 mt-1">{service.price}</div>
                  </div>
                  <button className="bg-green-600 text-white p-3 rounded-xl hover:bg-green-700 transition-colors shadow-lg hover:shadow-xl">Book</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Appliance Services */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-900 mb-16">
            Appliance <span className="text-purple-600">Repair</span> Services
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {applianceServices.map((service, index) => (
              <div
                key={index}
                className="group bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 border border-purple-100"
              >
                <div className="flex items-center gap-4">
                  <div className="text-4xl group-hover:scale-110 transition-transform">{service.icon}</div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 text-lg group-hover:text-purple-600 transition-colors">{service.name}</h3>
                    <div className="text-2xl font-bold text-purple-600 mt-1">{service.price}</div>
                  </div>
                  <button className="bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700 transition-colors shadow-lg hover:shadow-xl">Repair</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Renovation Services */}
      <section className="py-20 bg-gradient-to-br from-orange-50 to-red-50">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-900 mb-16">
            Renovation & <span className="text-orange-600">Fabrication</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {renovationServices.map((service, index) => (
              <div
                key={index}
                className="group text-center bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 border border-orange-100"
              >
                <div className="text-6xl mb-6 group-hover:scale-110 transition-transform">{service.image}</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-orange-600 transition-colors">{service.name}</h3>
                <p className="text-gray-600 mb-6">{service.description}</p>
                <div className="text-3xl font-bold text-orange-600 mb-6">Starting at {service.starting}</div>
                <button className="w-full bg-orange-600 text-white py-4 rounded-xl hover:bg-orange-700 transition-all font-bold text-lg shadow-lg hover:shadow-xl">Get Quote</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gradient-to-br from-gray-900 to-black text-white">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">What Our <span className="text-yellow-400">Customers</span> Say</h2>
          <p className="text-xl text-gray-300 text-center mb-16 max-w-2xl mx-auto">Don't just take our word for it - hear from our satisfied customers</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20 hover:border-white/40 transition-all duration-300 hover:scale-105">
                <div className="flex items-center gap-2 mb-4">{renderStars(testimonial.rating)}</div>
                <p className="text-gray-200 text-lg mb-6 leading-relaxed">"{testimonial.comment}"</p>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white text-lg">{testimonial.name}</div>
                    <div className="text-gray-400">{testimonial.location}</div>
                  </div>
                  <div className="bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-bold">{testimonial.service}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Section */}
      <section id="blog" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Latest From <span className="text-blue-600">Our Blog</span></h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Discover tips, trends, and insights to keep your home in perfect condition</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.map((post, index) => (
              <div key={index} className="group bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 border border-gray-100 overflow-hidden">
                <div className="p-8">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-4xl">{post.image}</span>
                    {post.popular && <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-bold">🔥 Popular</span>}
                  </div>

                  <span className="text-blue-600 font-semibold bg-blue-50 px-3 py-1 rounded-full text-sm mb-4 inline-block">{post.category}</span>

                  <h4 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors leading-tight">{post.title}</h4>

                  <p className="text-gray-600 mb-6 leading-relaxed">{post.description}</p>

                  <div className="flex justify-between items-center text-sm text-gray-500 border-t pt-4">
                    <span className="font-semibold">{post.date}</span>
                    <span className="flex items-center gap-1">📖 {post.readTime}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white pt-20 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            <div>
              <h4 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white">HT</div>
                HomeTriangle
              </h4>
              <p className="text-gray-400 leading-relaxed mb-6">Your trusted partner for premium home services. We connect you with verified professionals for all your home needs.</p>
              <div className="flex gap-4">
                {["Facebook", "Twitter", "Instagram", "LinkedIn"].map((social, index) => (
                  <a key={index} href="#" className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center hover:bg-blue-600 transition-all hover:scale-110">
                    {social[0]}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-lg font-bold mb-6">Our Services</h4>
              <ul className="space-y-3 text-gray-400">
                {serviceCategories.slice(0, 5).map((service, index) => (
                  <li key={index}>
                    <a href="#" className="hover:text-white transition-colors flex items-center gap-2">
                      <span>{service.icon}</span>
                      {service.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-bold mb-6">Quick Links</h4>
              <ul className="space-y-3 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-bold mb-6">Contact Info</h4>
              <div className="space-y-4 text-gray-400">
                <div className="flex items-center gap-3">
                  <span className="text-xl">📞</span>
                  <div>
                    <div>+91 98765 43210</div>
                    <div className="text-sm text-gray-500">Mon-Sun, 8AM-11PM</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xl">✉️</span>
                  <div>
                    <div>support@hometriangle.com</div>
                    <div className="text-sm text-gray-500">Quick response</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xl">🏢</span>
                  <div>
                    <div>123 Business Street</div>
                    <div className="text-sm text-gray-500">Pune, Maharashtra</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p className="text-lg mb-2">© 2024 HomeTriangle. All rights reserved.</p>
            <p className="text-sm">Trusted by thousands of homeowners across India</p>
          </div>
        </div>
      </footer>
    </div>
  );
}