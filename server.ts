import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Ensure assets directory exists
  const assetsDir = path.join(__dirname, "assets");
  const categories = ["anime", "benz", "bmw", "cars", "love", "nature", "space", "thomas", "virat"];
  
  if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
    categories.forEach(cat => {
      const catPath = path.join(assetsDir, cat);
      if (!fs.existsSync(catPath)) {
        fs.mkdirSync(catPath);
      }
    });
  }

  // Serve static files from root
  app.use(express.static(__dirname));

  // API to list wallpapers
  app.get("/api/wallpapers", (req, res) => {
    try {
      const results: any[] = [];
      
      if (fs.existsSync(assetsDir)) {
        const folders = fs.readdirSync(assetsDir);
        
        folders.forEach(category => {
          const categoryPath = path.join(assetsDir, category);
          if (fs.statSync(categoryPath).isDirectory()) {
            const files = fs.readdirSync(categoryPath);
            files.forEach(file => {
              if (/\.(png|jpe?g|webp)$/i.test(file)) {
                results.push({
                  id: `${category}-${file}`,
                  name: file.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "),
                  category: category.charAt(0).toUpperCase() + category.slice(1),
                  url: `/assets/${category}/${file}`,
                  filename: file
                });
              }
            });
          }
        });
      }
      
      res.json(results);
    } catch (error) {
      console.error("Error scanning wallpapers:", error);
      res.status(500).json({ error: "Failed to scan wallpapers" });
    }
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
