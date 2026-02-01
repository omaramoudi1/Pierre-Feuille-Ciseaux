import path from "path";
import { fileURLToPath } from "url";
import CopyPlugin from "copy-webpack-plugin";
import HtmlWebpackPlugin from "html-webpack-plugin";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OUTPUT_DIR = path.resolve(__dirname, "..", "server", "public");

export default {
  entry: path.resolve(__dirname, "src", "js", "main.js"),
  output: {
    filename: "bundle.[contenthash].js",
    path: OUTPUT_DIR,
    clean: true
  },
  resolve: {
    extensions: [".js"]
  },
  plugins: [
    // pages statiques sans script
    new CopyPlugin({
      patterns: [
        { from: path.resolve(__dirname, "src/pages/index.html"), to: "index.html" },
        { from: path.resolve(__dirname, "src/pages/about.html"), to: "about.html" },
        { from: path.resolve(__dirname, "src/pages/404.html"), to: "404.html" },
        { from: path.resolve(__dirname, "src/css"), to: "css" },
        { from: path.resolve(__dirname, "src/assets"), to: "assets" }
      ]
    }),

    // injection du bundle dans pfc.html
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, "src/pages/pfc.html"),
      filename: "pfc.html",
      inject: "body"
    }), new HtmlWebpackPlugin({
      template: "src/pages/pfcia.html",
      filename: "pfcia.html",
      inject: "body",
    }),
  ],
};


