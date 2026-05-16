import React from "react";
import "@/App.css";
import { Toaster } from "sonner";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { FeaturedVisuals } from "./components/FeaturedVisuals";
import { About } from "./components/About";
import { Music } from "./components/Music";
import { Gallery } from "./components/Gallery";
import { Merch } from "./components/Merch";
import { Booking } from "./components/Booking";
import { Community } from "./components/Community";
import { Footer } from "./components/Footer";

function App() {
  return (
    <div className="App relative">
      <Navbar />
      <main>
        <Hero />
        <FeaturedVisuals />
        <About />
        <Music />
        <Gallery />
        <Merch />
        <Booking />
        <Community />
      </main>
      <Footer />
      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: "rgba(10,10,10,0.92)",
            border: "1px solid rgba(212,175,55,0.25)",
            color: "#f5f5f5",
            backdropFilter: "blur(20px)",
          },
        }}
      />
    </div>
  );
}

export default App;
