
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Image, Heart, ArrowDown } from "lucide-react";
import { fetchEvent } from "../services/albumService";

function Home() {
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const data = await fetchEvent();
        setEvent(data);
      } catch (err) {
        console.error(err);
        setError("Tidak dapat memuat informasi acara.");
      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, []);

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Makassar",
    });
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#faf8f5] flex items-center justify-center">
        <p className="font-serif text-xl text-[#7b6857]">
          Loading our memories...
        </p>
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="min-h-screen bg-[#faf8f5] flex items-center justify-center p-6">
        <p className="text-gray-500">
          {error || "Event tidak ditemukan."}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf8f5] text-[#5b5148]">

      {/* Navigation */}
      <nav className="absolute top-0 left-0 right-0 z-20">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-6 flex justify-between items-center">

          <span className="font-serif text-xl text-white">
            Kepingan Memori
          </span>

          <button
            onClick={() => navigate("/gallery")}
            className="text-white text-sm tracking-wider border border-white/60 rounded-full px-5 py-2 hover:bg-white hover:text-[#5b5148] transition"
          >
            View Gallery
          </button>

        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-[720px] h-[90vh] max-h-[950px] flex items-center justify-center overflow-hidden bg-[#b8aa9b]">

        {event.cover_url ? (
          <img
            src={event.cover_url}
            alt="Wedding cover"
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#b9aa9a] via-[#948476] to-[#62564d]" />
        )}

        <div className="absolute inset-0 bg-black/35" />

        <div className="relative z-10 text-center px-6 max-w-3xl mx-auto text-white">

          <p className="uppercase tracking-[0.4em] text-[10px] md:text-xs mb-8">
            A Celebration of Love
          </p>

          <div className="w-12 h-px bg-white/70 mx-auto mb-8" />

          <h1 className="font-serif text-5xl sm:text-6xl md:text-8xl leading-tight">
            {event.event_name}
          </h1>

          <p className="font-serif italic text-xl md:text-2xl mt-6">
            Every Moment, A Memory.
          </p>

          <p className="text-sm md:text-base text-white/80 mt-8 tracking-wider">
            {formatDate(event.event_date)}
          </p>



          <div className="mt-14 flex justify-center">
            <ArrowDown size={20} className="animate-bounce text-white/80" />
          </div>

        </div>
      </section>

      {/* Introduction */}
      <section className="py-24 px-6 text-center max-w-3xl mx-auto">

        <p className="text-[10px] tracking-[0.4em] uppercase text-[#a18e7b] mb-6">
          Welcome to our celebration
        </p>

        <h2 className="font-serif text-3xl md:text-5xl leading-tight">
          Be Part of Our
          <br />
          Beautiful Memories
        </h2>

        <div className="w-12 h-px bg-[#c6b7a7] mx-auto my-8" />

        <p className="text-gray-500 leading-8 text-sm md:text-base">
          {event.description ||
            "Hari istimewa ini akan menjadi lebih bermakna dengan kehadiranmu. Abadikan momen dan bagikan kenangan terbaik bersama kami."}
        </p>

      </section>

      {/* How it works */}
      <section className="bg-[#f1ede7] py-20 px-6">

        <div className="max-w-5xl mx-auto text-center">

          <p className="text-[10px] tracking-[0.4em] uppercase text-[#a18e7b] mb-5">
            Capture your moments
          </p>

          <h2 className="font-serif text-3xl md:text-4xl">
            Make a Memory With Us
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-16">

            <div className="text-center">
              <Camera size={30} strokeWidth={1} className="mx-auto mb-5 text-[#8a7663]" />
              <h3 className="font-serif text-xl mb-3">01. Capture</h3>
              <p className="text-sm text-gray-500 leading-7">
                Take a photo and capture your special moment.
              </p>
            </div>

            <div className="text-center">
              <Heart size={30} strokeWidth={1} className="mx-auto mb-5 text-[#8a7663]" />
              <h3 className="font-serif text-xl mb-3">02. Share</h3>
              <p className="text-sm text-gray-500 leading-7">
                Write your name and a heartfelt message.
              </p>
            </div>

            <div className="text-center">
              <Image size={30} strokeWidth={1} className="mx-auto mb-5 text-[#8a7663]" />
              <h3 className="font-serif text-xl mb-3">03. Remember</h3>
              <p className="text-sm text-gray-500 leading-7">
                See your Polaroid become part of our album.
              </p>
            </div>

          </div>

          <button
            onClick={() => navigate("/camera")}
            className="mt-12 inline-flex items-center gap-3 bg-white text-[#66584c] px-9 py-4 rounded-full text-sm tracking-wider hover:bg-[#7b6857] hover:text-white transition shadow-lg"
          >
            <Camera size={18} />
            Take Your Photo
          </button>

        </div>
      </section>

      {/* Gallery CTA */}
      <section className="py-24 px-6 text-center">

        <p className="text-[10px] tracking-[0.4em] uppercase text-[#a18e7b] mb-5">
          Our collection
        </p>

        <h2 className="font-serif text-3xl md:text-5xl">
          Moments We Keep
        </h2>

        <p className="text-sm text-gray-500 mt-5 max-w-md mx-auto leading-7">
          Explore every little moment shared by the people
          who make this celebration special.
        </p>

        <button
          onClick={() => navigate("/gallery")}
          className="mt-9 inline-flex items-center gap-3 border border-[#9c8976] text-[#7b6857] px-8 py-4 rounded-full text-sm hover:bg-[#7b6857] hover:text-white transition"
        >
          <Image size={18} />
          Explore Gallery
        </button>

      </section>

      {/* Footer */}
      <footer className="bg-[#eae3da] text-center py-12 px-6">

        <p className="font-serif text-3xl text-[#6d5c4d]">
          Kepingan Memori.
        </p>

        <p className="text-xs text-gray-500 mt-4 tracking-wider">
          EVERY MOMENT, A MEMORY.
        </p>

        <div className="w-10 h-px bg-[#b8a795] mx-auto my-6" />

        <p className="text-xs text-gray-500">
          Made with love.
        </p>

      </footer>

    </main>
  );
}

export default Home;
