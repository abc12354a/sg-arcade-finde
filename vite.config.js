import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves this at https://abc12354a.github.io/sg-arcade-finde/
  // (base matches the repo name, which is missing the trailing "r")
  base: "/sg-arcade-finde/",
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "firebase-firestore", test: /node_modules[\\/](@firebase[\\/]firestore|firebase[\\/]firestore)/ },
            { name: "firebase-auth", test: /node_modules[\\/](@firebase|firebase)/ },
            { name: "leaflet", test: /node_modules[\\/](leaflet|react-leaflet|@react-leaflet)/ },
            { name: "react-vendor", test: /node_modules[\\/](react|react-dom|scheduler)/ },
          ],
        },
      },
    },
  },
});
