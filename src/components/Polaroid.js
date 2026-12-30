
import { motion } from "framer-motion";
import { ImageOff } from "lucide-react";
import { useState } from "react";

function Polaroid({ photo, index = 0 }) {
  const [imageError, setImageError] = useState(false);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: Math.min(index * 0.04, 0.3),
      }}
      whileHover={{ y: -5 }}
      className="bg-white rounded-xl overflow-hidden border border-[#eee9e2] shadow-sm hover:shadow-lg transition-shadow duration-300"
    >
      {/* Photo */}
      <div className="aspect-square bg-[#f0ede8] overflow-hidden">
        {!imageError && photo.file_url ? (
          <img
            src={photo.file_url}
            alt={`Foto ${photo.guest_name}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 gap-2">
            <ImageOff size={35} />
            <span className="text-xs">Foto tidak tersedia</span>
          </div>
        )}
      </div>

      {/* Guest information */}
      <div className="p-4 text-center">
        <h3 className="font-serif text-lg text-[#5b5148] break-words">
          {photo.guest_name}
        </h3>

        <p className="text-sm text-gray-500 mt-2 leading-relaxed whitespace-pre-wrap break-words">
          {photo.message}
        </p>

        <p className="text-[10px] text-gray-400 mt-4 tracking-[0.2em]">
          A MEMORY TO KEEP
        </p>
      </div>
    </motion.article>
  );
}

export default Polaroid;
